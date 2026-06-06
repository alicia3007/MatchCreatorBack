const toStringArray = (value: unknown): string[] => {
  if (!value) return [];

  if (typeof value === 'string') {
    return value
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      if (!item || typeof item !== 'object') return '';

      const record = item as Record<string, unknown>;
      const candidate =
        record.text ?? record.name ?? record.platform ?? record.value ?? '';

      return typeof candidate === 'string'
        ? candidate.trim()
        : String(candidate).trim();
    })
    .filter(Boolean);
};

const toNetworkArray = (value: unknown) => {
  if (!Array.isArray(value)) return [];

  return value.map((item) => {
    if (!item || typeof item !== 'object') {
      return { name: '', handle: '', followers: 0 };
    }

    const record = item as Record<string, unknown>;
    return {
      name: String(record.name ?? record.platform ?? '').trim(),
      handle: String(record.handle ?? record.username ?? record.url ?? '').trim(),
      followers: Number(record.followers ?? 0),
    };
  });
};

export const normalizeCampaignPayload = (payload: Record<string, any>) => {
  const requirements = [
    ...toStringArray(payload.requirements),
    ...toStringArray(payload.requirements_list),
    ...toStringArray(payload.requirementsList),
    ...toStringArray(payload.deliverables),
  ];

  return {
    ...payload,
    title: payload.title ?? payload.name ?? '',
    name: payload.name ?? payload.title ?? '',
    categories: payload.categories ?? payload.creatorType ?? [],
    creatorType: payload.creatorType ?? payload.categories ?? [],
    socialPlatform: payload.socialPlatform ?? payload.platforms ?? [],
    requirements: requirements.length
      ? requirements.join('\n')
      : typeof payload.requirements === 'string'
        ? payload.requirements
        : '',
    requirementsList: requirements.length
      ? requirements
      : toStringArray(payload.requirementsList),
  };
};

export const normalizeCreatorPayload = (payload: Record<string, any>) => {
  const usernameRaw =
    payload.username ??
    payload.publicName?.replace(/^@/, '') ??
    payload.name ??
    '';

  const username = String(usernameRaw).trim();

  const normalized: Record<string, any> = {
    ...payload,
    bio: payload.bio ?? payload.experienceDescription ?? payload.experience ?? '',
    categories: payload.categories ?? payload.contentType ?? payload.contentTypes ?? [],
    networks: payload.networks ?? payload.socialMedia ?? payload.socialPlatforms ?? [],
    photoUrl: payload.photoUrl ?? payload.avatar ?? '',
    publicName: payload.publicName ?? (username ? `@${String(username).replace(/^@/, '')}` : ''),
    availability: payload.availability ?? 'Disponible',
    portfolio: payload.portfolio ?? [],
    age: payload.age,
    birthDate: payload.birthDate,
    city: payload.city ?? payload.location ?? '',
    education: payload.education ?? '',
    pricing: payload.pricing ?? [],
    socialMedia: toNetworkArray(payload.socialMedia ?? payload.socialPlatforms ?? payload.networks),
  };

  // Avoid overriding existing username with empty string (unique index in DB).
  if (username) {
    normalized.username = username;
  }

  return normalized;
};

export const normalizeCompanyPayload = (payload: Record<string, any>) => ({
  ...payload,
  name: payload.name ?? '',
  description: payload.description ?? payload.companyDescription ?? '',
  logo: payload.logo ?? payload.avatar ?? '',
  industry: payload.industry ?? payload.sector ?? '',
  budget: payload.budget ?? '',
  objectives: payload.objectives ?? (payload.companyDescription ? [payload.companyDescription] : []),
  sector: payload.sector ?? payload.industry ?? '',
});