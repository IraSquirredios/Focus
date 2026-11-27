import asyncio
import time
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

from application.settings import settings


class ExternalApi:
    def __init__(self):
        self._client = httpx.AsyncClient(
            base_url=settings.request.api_url,
            timeout=httpx.Timeout(
                settings.request.timeout,
                connect=settings.request.connect_timeout,
            ),
        )
        self._token: str | None = None
        self._token_expires_at: float = 0.0
        self._token_lock = asyncio.Lock()

    async def _get_token(self) -> str:
        if self._token and time.time() < self._token_expires_at - 30:
            return self._token

        async with self._token_lock:
            if self._token and time.time() < self._token_expires_at - 30:
                return self._token

            resp = await self._client.post(
                "/api/users/token",
                data={
                    "grant_type": "password",
                    "username": settings.request.external_username,
                    "password": settings.request.external_password.get_secret_value(),
                },
            )
            resp.raise_for_status()
            data = resp.json()
            self._token = data["access_token"]

            self._token_expires_at = time.time() + data.get("expires_in", 3600)
            return self._token

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=10),
        retry=retry_if_exception_type((httpx.ReadTimeout, httpx.ConnectError)),
        reraise=True,
    )
    async def get(self, url: str, **kwargs) -> dict:
        headers = kwargs.pop("headers", {})
        token = await self._get_token()
        headers["Authorization"] = f"Bearer {token}"
        resp = await self._client.get(url, headers=headers, **kwargs)

        if resp.status_code == 401:
            self._token = None
            token = await self._get_token()
            headers["Authorization"] = f"Bearer {token}"
            resp = await self._client.get(url, headers=headers, **kwargs)

        resp.raise_for_status()
        return resp.json()

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=10),
        retry=retry_if_exception_type((httpx.ReadTimeout, httpx.ConnectError)),
        reraise=True,
    )
    async def post(self, url: str, **kwargs) -> dict:
        headers = kwargs.pop("headers", {})
        token = await self._get_token()
        headers["Authorization"] = f"Bearer {token}"
        resp = await self._client.post(url, headers=headers, **kwargs)

        if resp.status_code == 401:
            self._token = None
            token = await self._get_token()
            headers["Authorization"] = f"Bearer {token}"
            resp = await self._client.post(url, headers=headers, **kwargs)

        resp.raise_for_status()
        return resp.json()

    async def close(self):
        await self._client.aclose()
