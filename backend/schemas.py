

from pydantic import BaseModel, Field, field_validator

class EquipmentCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    type: str = Field(min_length=1, max_length=50)
    status: str = "Available"

    @field_validator("name", "type")
    @classmethod
    def remove_extra_spaces(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("status")
    @classmethod
    def validate_status(cls, value):
        allowed_statuses = [
            "Available",
            "In Use",
            "Under Maintenance"
        ]

        value = value.strip()

        if value not in allowed_statuses:
            raise ValueError(
                "Status must be Available, In Use, or Under Maintenance"
            )

        return value



# Equipment response schema
class EquipmentResponse(BaseModel):
    id: int
    name: str
    type: str
    status: str

    class Config:
        from_attributes = True


# User registration schema
class UserCreate(BaseModel):
    email: str = Field(min_length=5, max_length=100)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def clean_email(cls, value):
        return value.strip().lower()


# User login schema
class UserLogin(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def clean_email(cls, value):
        return value.strip().lower()


# JWT token response schema
class TokenResponse(BaseModel):
    access_token: str
    token_type: str
