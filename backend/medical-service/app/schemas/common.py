from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict, Field


class InputSchema(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
        allow_inf_nan=False
    )


class OutputSchema(BaseModel):
    model_config = ConfigDict(
        from_attributes=True
    )


class Pagination(InputSchema):
    page: int = Field(default=1, ge=1, le=1000000)
    limit: int = Field(default=50, ge=1, le=100)

    @property
    def offset(self):
        return (self.page - 1) * self.limit


class PaginationInfo(OutputSchema):
    pagina: int
    limite: int
    total_registros: int
    total_paginas: int


T = TypeVar("T")


class PaginatedResponse(OutputSchema, Generic[T]):
    dados: list[T]
    paginacao: PaginationInfo
