from repositories.role_repository import RoleRepository
from app.logger import get_logger

logger = get_logger(__name__)

ROLE_HIERARCHY = {
    'executive': 2,
    'analyst': 1,
}

DEFAULT_ROLE = 'analyst'


class RoleService:
    def __init__(self):
        self._repo = RoleRepository()

    def resolve_role(self, username: str) -> str:
        """Resolve the effective role for a user. Defaults to analyst if not found."""
        role = self._repo.get_role_for_user(username)
        if role and role in ROLE_HIERARCHY:
            logger.info("Resolved role for %s: %s", username, role)
            return role
        logger.info("No explicit role for %s, defaulting to %s", username, DEFAULT_ROLE)
        return DEFAULT_ROLE

    @staticmethod
    def has_access(user_role: str, required_role: str) -> bool:
        """Check if user_role meets the required_role threshold."""
        user_level = ROLE_HIERARCHY.get(user_role, 0)
        required_level = ROLE_HIERARCHY.get(required_role, 0)
        return user_level >= required_level
