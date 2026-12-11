def get_role(user):
    """Return 'vendor' or 'customer'. Users without a profile (e.g. the admin) count as customers."""
    profile = getattr(user, 'profile', None)
    return profile.role if profile else 'customer'