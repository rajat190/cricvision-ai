from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class BallType(str, Enum):
    PACE = "pace"
    SPIN = "spin"
    SWING = "swing"
    SEAM = "seam"
    BOUNCER = "bouncer"
    YORKER = "yorker"
    FULL_TOSS = "full_toss"
    GOOD_LENGTH = "good_length"
    SHORT = "short"
    UNKNOWN = "unknown"


class ShotType(str, Enum):
    COVER_DRIVE = "cover_drive"
    STRAIGHT_DRIVE = "straight_drive"
    ON_DRIVE = "on_drive"
    OFF_DRIVE = "off_drive"
    SQUARE_CUT = "square_cut"
    LATE_CUT = "late_cut"
    PULL = "pull"
    HOOK = "hook"
    SWEEP = "sweep"
    REVERSE_SWEEP = "reverse_sweep"
    FLICK = "flick"
    LEG_GLANCE = "leg_glance"
    UPPER_CUT = "upper_cut"
    SCOOP = "scoop"
    DEFENCE = "defence"
    LEAVE = "leave"
    BLOCK = "block"
    SLOG = "slog"
    LOFTED = "lofted"
    EDGE = "edge"
    MISSED = "missed"
    UNKNOWN = "unknown"


class ShotDirection(str, Enum):
    POINT = "point"
    COVER = "cover"
    MID_OFF = "mid_off"
    STRAIGHT = "straight"
    MID_ON = "mid_on"
    MID_WICKET = "mid_wicket"
    SQUARE_LEG = "square_leg"
    FINE_LEG = "fine_leg"
    THIRD_MAN = "third_man"
    LONG_ON = "long_on"
    LONG_OFF = "long_off"
    DEEP_MID_WICKET = "deep_mid_wicket"
    BEHIND = "behind"
    UNKNOWN = "unknown"


class BowlerType(str, Enum):
    FAST = "fast"
    MEDIUM_FAST = "medium_fast"
    MEDIUM = "medium"
    OFF_SPIN = "off_spin"
    LEG_SPIN = "leg_spin"
    LEFT_ARM_SPIN = "left_arm_spin"
    LEFT_ARM_PACE = "left_arm_pace"
    UNKNOWN = "unknown"


class DismissalType(str, Enum):
    BOWLED = "bowled"
    CAUGHT = "caught"
    LBW = "lbw"
    RUN_OUT = "run_out"
    STUMPED = "stumped"
    HIT_WICKET = "hit_wicket"
    NOT_OUT = "not_out"
    NONE = "none"


class DeliveryAnalysis(BaseModel):
    delivery_number: int = 0
    over_number: Optional[float] = None
    timestamp_seconds: Optional[float] = None

    ball_type: str = "unknown"
    ball_line: Optional[str] = None  # off stump, middle, leg stump, wide outside off, etc.
    ball_length: Optional[str] = None  # short, good length, full, yorker length
    ball_speed_kmh: Optional[float] = None
    swing_or_spin: Optional[str] = None  # inswing, outswing, off-break, leg-break, etc.

    bowler_type: str = "unknown"
    bowler_action: Optional[str] = None  # over the wicket, round the wicket
    bowler_name: Optional[str] = None

    shot_type: str = "unknown"
    shot_direction: str = "unknown"
    shot_elevation: Optional[str] = None  # along the ground, aerial, lofted
    foot_movement: Optional[str] = None  # front foot, back foot, no movement

    batsman_name: Optional[str] = None
    batting_hand: Optional[str] = None  # right-hand, left-hand

    runs_scored: int = 0
    is_boundary: bool = False
    is_six: bool = False
    is_dot_ball: bool = False
    is_wide: bool = False
    is_no_ball: bool = False
    is_wicket: bool = False
    dismissal_type: Optional[str] = None

    extras: int = 0
    extras_type: Optional[str] = None  # wide, no-ball, bye, leg-bye

    field_position_notes: Optional[str] = None
    commentary: Optional[str] = None
    confidence_score: Optional[float] = None


class MatchAnalysis(BaseModel):
    id: Optional[str] = Field(None, alias="_id")
    match_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    media_type: str  # "image" or "video"
    media_url: Optional[str] = None
    file_name: str

    match_context: Optional[dict] = None
    deliveries: list[DeliveryAnalysis] = []
    summary: Optional[dict] = None

    class Config:
        populate_by_name = True


class AnalysisRequest(BaseModel):
    match_id: Optional[str] = None
    analysis_type: str = "full"  # "full", "single_delivery", "batting", "bowling"
    additional_context: Optional[str] = None


class MatchSummary(BaseModel):
    total_runs: int = 0
    total_balls: int = 0
    total_wickets: int = 0
    total_boundaries: int = 0
    total_sixes: int = 0
    dot_ball_percentage: float = 0.0
    run_rate: float = 0.0
    extras_total: int = 0

    shot_distribution: dict = {}
    ball_type_distribution: dict = {}
    direction_distribution: dict = {}
    scoring_zones: dict = {}
    runs_per_over: list = []

    batting_stats: dict = {}
    bowling_stats: dict = {}
