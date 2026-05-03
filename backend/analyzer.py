from google import genai
from google.genai import types
import json
import re
import time
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

MODELS_TO_TRY = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
]

_client = None

CRICKET_ANALYSIS_PROMPT = """You are an expert cricket analyst AI. Analyze this cricket match {media_type} and extract EVERY delivery/ball you can identify.

For EACH delivery you can detect, provide detailed analysis in the following JSON structure. Return a JSON object with these fields:

{{
  "match_context": {{
    "format": "T20/ODI/Test/Unknown",
    "venue": "stadium name if visible",
    "teams": ["team1", "team2"],
    "innings": 1 or 2,
    "match_situation": "brief description of match situation"
  }},
  "deliveries": [
    {{
      "delivery_number": 1,
      "over_number": "e.g. 4.3",
      "timestamp_seconds": null,

      "ball_type": "pace/spin/swing/seam/bouncer/yorker/full_toss/good_length/short/unknown",
      "ball_line": "off stump/middle/leg stump/wide outside off/wide down leg/on the stumps",
      "ball_length": "short/short of length/good length/full/yorker length/overpitched",
      "ball_speed_kmh": null,
      "swing_or_spin": "inswing/outswing/off-break/leg-break/googly/doosra/slider/arm ball/none/unknown",

      "bowler_type": "fast/medium_fast/medium/off_spin/leg_spin/left_arm_spin/left_arm_pace/unknown",
      "bowler_action": "over the wicket/round the wicket",
      "bowler_name": "name if identifiable or null",

      "shot_type": "cover_drive/straight_drive/on_drive/off_drive/square_cut/late_cut/pull/hook/sweep/reverse_sweep/flick/leg_glance/upper_cut/scoop/defence/leave/block/slog/lofted/edge/missed/unknown",
      "shot_direction": "point/cover/mid_off/straight/mid_on/mid_wicket/square_leg/fine_leg/third_man/long_on/long_off/deep_mid_wicket/behind/unknown",
      "shot_elevation": "along the ground/aerial/lofted",
      "foot_movement": "front foot/back foot/no movement/charging down",

      "batsman_name": "name if identifiable or null",
      "batting_hand": "right-hand/left-hand/unknown",

      "runs_scored": 0,
      "is_boundary": false,
      "is_six": false,
      "is_dot_ball": true,
      "is_wide": false,
      "is_no_ball": false,
      "is_wicket": false,
      "dismissal_type": null,

      "extras": 0,
      "extras_type": null,

      "field_position_notes": "notable fielding positions or changes",
      "commentary": "Natural language commentary describing what happened",
      "confidence_score": 0.85
    }}
  ],
  "summary": {{
    "total_deliveries_analyzed": 1,
    "total_runs": 0,
    "total_wickets": 0,
    "total_boundaries": 0,
    "total_sixes": 0,
    "key_observations": ["observation 1", "observation 2"],
    "batting_assessment": "Overall assessment of batting performance",
    "bowling_assessment": "Overall assessment of bowling performance"
  }}
}}

IMPORTANT RULES:
1. If it's a single image, analyze the ONE delivery shown - identify everything you can see
2. If it's a video, analyze EVERY delivery you can identify frame by frame
3. Look at the scoreboard if visible for runs, overs, etc.
4. Estimate ball speed from bowler type if not shown on screen
5. Identify shot type from batsman's body position, bat angle, and ball trajectory
6. Determine direction from where the ball goes after being hit
7. Be specific - don't say "unknown" if you can make a reasonable inference
8. Set confidence_score based on how clearly you can see the action (0.0 to 1.0)
9. RETURN ONLY VALID JSON - no markdown, no code fences, no explanation outside JSON

{additional_context}"""


def configure_gemini(api_key: str):
    global _client
    _client = genai.Client(api_key=api_key)
    logger.info("Google GenAI client initialized with API key")


def _call_with_fallback(contents: list, max_retries: int = 2) -> str:
    global _client
    last_error = None

    for model_name in MODELS_TO_TRY:
        for attempt in range(max_retries):
            try:
                logger.info(f"Trying model: {model_name} (attempt {attempt + 1})")
                response = _client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        temperature=0.1,
                        max_output_tokens=8192,
                    )
                )
                logger.info(f"Success with model: {model_name}")
                return response.text
            except Exception as e:
                last_error = e
                error_str = str(e)
                if "429" in error_str or "quota" in error_str.lower():
                    wait_time = 5 * (attempt + 1)
                    logger.warning(f"{model_name} rate limited, waiting {wait_time}s...")
                    time.sleep(wait_time)
                    continue
                elif "404" in error_str or "not found" in error_str.lower():
                    logger.warning(f"Model {model_name} not available, trying next...")
                    break
                else:
                    logger.error(f"Error with {model_name}: {error_str}")
                    raise

    raise last_error or Exception("All models exhausted")


async def analyze_image(file_path: str, additional_context: str = "") -> dict:
    image_bytes = Path(file_path).read_bytes()
    ext = Path(file_path).suffix.lower()
    mime_map = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
                ".gif": "image/gif", ".webp": "image/webp", ".bmp": "image/bmp"}
    mime = mime_map.get(ext, "image/jpeg")

    image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime)

    prompt = CRICKET_ANALYSIS_PROMPT.format(
        media_type="image",
        additional_context=f"Additional context: {additional_context}" if additional_context else ""
    )

    response_text = _call_with_fallback([prompt, image_part])
    return _parse_response(response_text)


async def analyze_video(file_path: str, additional_context: str = "") -> dict:
    video_bytes = Path(file_path).read_bytes()
    ext = Path(file_path).suffix.lower()
    mime_map = {".mp4": "video/mp4", ".avi": "video/avi", ".mov": "video/quicktime",
                ".mkv": "video/x-matroska", ".webm": "video/webm", ".flv": "video/x-flv"}
    mime = mime_map.get(ext, "video/mp4")

    video_part = types.Part.from_bytes(data=video_bytes, mime_type=mime)

    prompt = CRICKET_ANALYSIS_PROMPT.format(
        media_type="video",
        additional_context=f"Additional context: {additional_context}" if additional_context else ""
    )

    response_text = _call_with_fallback([prompt, video_part])
    return _parse_response(response_text)


def _parse_response(text: str) -> dict:
    cleaned = text.strip()

    json_match = re.search(r'```(?:json)?\s*(.*?)\s*```', cleaned, re.DOTALL)
    if json_match:
        cleaned = json_match.group(1)

    cleaned = cleaned.strip()
    if not cleaned.startswith('{'):
        start = cleaned.find('{')
        if start != -1:
            cleaned = cleaned[start:]

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return {
            "match_context": {},
            "deliveries": [],
            "summary": {"error": "Failed to parse AI response", "raw": text[:500]},
        }


def compute_statistics(analysis: dict) -> dict:
    deliveries = analysis.get("deliveries", [])
    if not deliveries:
        return analysis

    total_runs = sum(d.get("runs_scored", 0) for d in deliveries)
    total_extras = sum(d.get("extras", 0) for d in deliveries)
    total_balls = len([d for d in deliveries if not d.get("is_wide", False)])
    boundaries = len([d for d in deliveries if d.get("is_boundary", False)])
    sixes = len([d for d in deliveries if d.get("is_six", False)])
    dots = len([d for d in deliveries if d.get("is_dot_ball", False)])
    wickets = len([d for d in deliveries if d.get("is_wicket", False)])

    shot_dist = {}
    for d in deliveries:
        shot = d.get("shot_type", "unknown")
        shot_dist[shot] = shot_dist.get(shot, 0) + 1

    ball_type_dist = {}
    for d in deliveries:
        bt = d.get("ball_type", "unknown")
        ball_type_dist[bt] = ball_type_dist.get(bt, 0) + 1

    direction_dist = {}
    for d in deliveries:
        dir_ = d.get("shot_direction", "unknown")
        direction_dist[dir_] = direction_dist.get(dir_, 0) + 1

    scoring_zones = {}
    for d in deliveries:
        dir_ = d.get("shot_direction", "unknown")
        runs = d.get("runs_scored", 0)
        scoring_zones[dir_] = scoring_zones.get(dir_, 0) + runs

    batsman_stats = {}
    for d in deliveries:
        name = d.get("batsman_name") or "Unknown Batsman"
        if name not in batsman_stats:
            batsman_stats[name] = {"runs": 0, "balls": 0, "4s": 0, "6s": 0, "dots": 0}
        batsman_stats[name]["runs"] += d.get("runs_scored", 0)
        if not d.get("is_wide", False):
            batsman_stats[name]["balls"] += 1
        if d.get("is_boundary"):
            batsman_stats[name]["4s"] += 1
        if d.get("is_six"):
            batsman_stats[name]["6s"] += 1
        if d.get("is_dot_ball"):
            batsman_stats[name]["dots"] += 1

    for name, stats in batsman_stats.items():
        if stats["balls"] > 0:
            stats["strike_rate"] = round((stats["runs"] / stats["balls"]) * 100, 2)
        else:
            stats["strike_rate"] = 0.0

    bowler_stats = {}
    for d in deliveries:
        name = d.get("bowler_name") or "Unknown Bowler"
        if name not in bowler_stats:
            bowler_stats[name] = {"runs_conceded": 0, "balls": 0, "wickets": 0, "dots": 0, "wides": 0, "no_balls": 0}
        bowler_stats[name]["runs_conceded"] += d.get("runs_scored", 0) + d.get("extras", 0)
        if not d.get("is_wide", False):
            bowler_stats[name]["balls"] += 1
        if d.get("is_wicket"):
            bowler_stats[name]["wickets"] += 1
        if d.get("is_dot_ball"):
            bowler_stats[name]["dots"] += 1
        if d.get("is_wide"):
            bowler_stats[name]["wides"] += 1
        if d.get("is_no_ball"):
            bowler_stats[name]["no_balls"] += 1

    for name, stats in bowler_stats.items():
        overs = stats["balls"] // 6 + (stats["balls"] % 6) / 10
        if overs > 0:
            stats["economy"] = round(stats["runs_conceded"] / (stats["balls"] / 6), 2) if stats["balls"] > 0 else 0.0
        stats["overs"] = f"{stats['balls'] // 6}.{stats['balls'] % 6}"

    run_rate = round((total_runs / total_balls) * 6, 2) if total_balls > 0 else 0.0
    dot_pct = round((dots / len(deliveries)) * 100, 2) if deliveries else 0.0

    analysis["computed_stats"] = {
        "total_runs": total_runs,
        "total_balls": total_balls,
        "total_wickets": wickets,
        "total_boundaries": boundaries,
        "total_sixes": sixes,
        "total_extras": total_extras,
        "dot_ball_percentage": dot_pct,
        "run_rate": run_rate,
        "shot_distribution": shot_dist,
        "ball_type_distribution": ball_type_dist,
        "direction_distribution": direction_dist,
        "scoring_zones": scoring_zones,
        "batsman_stats": batsman_stats,
        "bowler_stats": bowler_stats,
    }

    return analysis
