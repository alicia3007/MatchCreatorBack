const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400';
const DEFAULT_LOGO =
  'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=400';

const toId = (value: any) => {
  if (!value) return '';

  // Prefer explicit id fields before calling toString on objects.
  if (value._id) {
    return typeof value._id === 'string' ? value._id : value._id.toString();
  }

  if (value.id) {
    return typeof value.id === 'string' ? value.id : value.id.toString();
  }

  return typeof value === 'string' ? value : value.toString?.() ?? '';
};

const formatDate = (value: any) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString();
};

const formatBudget = (value: any) => {
  if (value === null || value === undefined || value === '') return '';
  return typeof value === 'number' ? `${value.toLocaleString('en-US')} USD` : String(value);
};

export const mapSafeUser = (user: any) => {
  if (!user) return null;
  return {
    id: toId(user),
    email: user.email,
    name: user.name,
    role: user.role,
    language: user.language,
    isActive: user.isActive,
  };
};

export const mapReview = (review: any, fallbackFrom = '') => ({
  id: toId(review),
  from: fallbackFrom,
  rating: review.rating,
  comment: review.comment ?? '',
  date: formatDate(review.createdAt ?? review.date ?? review.updatedAt) ?? '',
});

export const mapCreatorProfile = (
  user: any,
  creator: any,
  reviews: any[] = [],
) => ({
  id: toId(creator) || toId(user),
  name: user?.name ?? '',
  email: user?.email ?? '',
  avatar: creator?.photoUrl || DEFAULT_AVATAR,
  publicName: creator?.username ? `@${creator.username.replace(/^@/, '')}` : '',
  bio: creator?.bio ?? '',
  contentType: creator?.categories ?? [],
  socialMedia: (creator?.networks ?? []).map((network: any) => ({
    platform: network.name,
    followers: Number(network.followers ?? 0),
    url: network.handle,
  })),
  experience: creator?.bio ?? '',
  portfolio: creator?.portfolio ?? [],
  availability: creator?.availability ?? 'Disponible',
  rating: creator?.rating ?? 0,
  reviews: reviews.map((review) => mapReview(review, review.authorName ?? '')),
  birthDate: formatDate(creator?.birthDate),
  age: creator?.age,
  city: creator?.city,
  education: creator?.education,
  pricing: creator?.pricing ?? [],
  totalFollowers:
    creator?.totalFollowers ??
    (creator?.networks ?? []).reduce(
      (sum: number, network: any) => sum + Number(network.followers ?? 0),
      0,
    ),
});

export const mapCompanyProfile = (
  user: any,
  company: any,
  reviews: any[] = [],
) => ({
  id: toId(company) || toId(user),
  name: company?.name ?? user?.name ?? '',
  email: user?.email ?? '',
  logo: company?.logo || DEFAULT_LOGO,
  sector: company?.industry ?? '',
  description: company?.description ?? '',
  budget: company?.budget ?? '',
  objectives: company?.objectives ?? [],
  rating: company?.rating ?? 0,
  reviews: reviews.map((review) => mapReview(review, review.authorName ?? '')),
  reviewCount: company?.reviewCount ?? reviews.length ?? 0,
});

export const mapApplication = (application: any, creatorName = '') => ({
  id: toId(application),
  campaignId: toId(application?.campaignId),
  creatorId: toId(application?.creatorId),
  creatorName,
  status:
    application?.status === 'pending'
      ? 'sent'
      : application?.status === 'accepted'
        ? 'accepted'
        : application?.status === 'rejected'
          ? 'rejected'
          : application?.status ?? 'sent',
  appliedDate:
    formatDate(application?.appliedAt ?? application?.createdAt) ?? '',
});

export const mapCampaign = (
  campaign: any,
  companyName = '',
  applicants: any[] = [],
) => ({
  id: toId(campaign),
  name: campaign?.name ?? campaign?.title ?? '',
  description: campaign?.description ?? '',
  companyId: toId(campaign?.companyId),
  companyName,
  objective: campaign?.objective ?? '',
  budget: formatBudget(campaign?.budget),
  startDate: formatDate(campaign?.startDate) ?? '',
  endDate: formatDate(campaign?.endDate) ?? '',
  creatorType: campaign?.creatorType ?? campaign?.categories ?? [],
  socialPlatform: campaign?.socialPlatform ?? [],
  requirements: campaign?.requirementsList ?? campaign?.requirements ?? [],
  status:
    campaign?.status === 'closed' || campaign?.isActive === false
      ? 'closed'
      : 'active',
  applicants: applicants.map((application) => mapApplication(application)),
  mainImage: campaign?.mainImage,
  bannerImage: campaign?.bannerImage,
});
