from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class LoginRequest(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )

    id: str
    username: str
    display_name: str


class LoginResponse(BaseModel):
    token: str
    user: UserResponse


class VerifyResponse(BaseModel):
    valid: bool
    user: UserResponse
