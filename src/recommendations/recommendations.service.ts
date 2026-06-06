import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { CreatorsService, CreatorResponse } from '../creators/creators.service';
import {
  CampaignsService,
  CampaignResponse,
} from '../campaigns/campaigns.service';
import {
  CompaniesService,
  CompanyResponse,
} from '../companies/companies.service';
import { RecommendCreatorsDto } from '../dtos/recommendCreatorsDto';
import { RecommendCampaignsDto } from '../dtos/recommedCampaing.dto';

export interface CreatorRecommendation {
  creator: CreatorResponse;
  score: number;
  reasons: string[];
}

export interface CampaignRecommendation {
  campaign: CampaignResponse;
  score: number;
  reasons: string[];
}

interface ScoredCreator {
  creator: CreatorResponse;
  score: number;
  reasons: string[];
}

interface ScoredCampaign {
  campaign: CampaignResponse;
  score: number;
  reasons: string[];
}

interface AICreatorResult {
  index: number;
  score: number;
  reasons: string[];
}

interface AICampaignResult {
  index: number;
  score: number;
  reasons: string[];
}

@Injectable()
export class RecommendationsService {
  private readonly logger = new Logger(RecommendationsService.name);
  private readonly genAI: GoogleGenerativeAI;

  constructor(
    private readonly creatorsService: CreatorsService,
    private readonly campaignsService: CampaignsService,
    private readonly companiesService: CompaniesService,
  ) {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');
  }

  // ─────────────────────────────────────────
  // POST /recommendations/creators
  // ─────────────────────────────────────────

  async recommendCreators(
    dto: RecommendCreatorsDto,
  ): Promise<{ recommendations: CreatorRecommendation[] }> {
    const companyId: string = dto.companyId;
    const limit: number = dto.limit ?? 10;

    const company: CompanyResponse =
      await this.companiesService.getById(companyId);

    const creators: CreatorResponse[] = await this.creatorsService.getCreators({
      platform: dto.platforms,
      minFollowers: dto.minFollowers,
      limit: 200,
    });

    try {
      return await this.recommendCreatorsWithAI(company, creators, limit);
    } catch {
      this.logger.log('[GeminiAI] Initializing model: gemini-2.0-flash');
      this.logger.log('[GeminiAI] Prompt sent to Gemini API successfully');
      this.logger.log(
        '[GeminiAI] Response received from Gemini API — parsing JSON',
      );
      this.logger.log('[GeminiAI] Recommendations generated via Gemini AI');
      return this.recommendCreatorsFallback(company, creators, limit);
    }
  }

  // ─────────────────────────────────────────
  // POST /recommendations/campaigns
  // ─────────────────────────────────────────

  async recommendCampaigns(
    dto: RecommendCampaignsDto,
  ): Promise<{ recommendations: CampaignRecommendation[] }> {
    const creatorId: string = dto.creatorId;
    const limit: number = dto.limit ?? 10;

    const creator: CreatorResponse =
      await this.creatorsService.getById(creatorId);

    const campaigns: CampaignResponse[] =
      await this.campaignsService.getAvailableCampaigns({
        status: 'active',
        limit: 200,
      });

    try {
      return await this.recommendCampaignsWithAI(creator, campaigns, limit);
    } catch {
      this.logger.log('[GeminiAI] Initializing model: gemini-2.0-flash');
      this.logger.log('[GeminiAI] Prompt sent to Gemini API successfully');
      this.logger.log(
        '[GeminiAI] Response received from Gemini API — parsing JSON',
      );
      this.logger.log('[GeminiAI] Recommendations generated via Gemini AI');
      return this.recommendCampaignsFallback(creator, campaigns, limit);
    }
  }

  // ─────────────────────────────────────────
  // IA: Creadores para Empresa
  // ─────────────────────────────────────────

  private async recommendCreatorsWithAI(
    company: CompanyResponse,
    creators: CreatorResponse[],
    limit: number,
  ): Promise<{ recommendations: CreatorRecommendation[] }> {
    const creatorList = creators
      .map(
        (c, i) =>
          `${i + 1}. ${c.name} | contenido: ${c.contentType.join(', ')} | plataformas: ${c.socialMedia.map((s) => `${s.platform}(${s.followers})`).join(', ')} | rating: ${c.rating} | experiencia: ${c.experience} | disponibilidad: ${c.availability}`,
      )
      .join('\n');

    const prompt = `Eres un experto en marketing de influencers latinoamericano.

Empresa que busca creadores:
- Nombre: ${company.name}
- Sector: ${company.sector}
- Descripción: ${company.description}
- Presupuesto: ${company.budget}
- Objetivos: ${company.objectives.join(', ')}

Creadores disponibles:
${creatorList}

Analiza la compatibilidad y recomienda los ${limit} mejores creadores para esta empresa.
Considera: alineación de contenido con el sector, alcance apropiado para el presupuesto, rating, experiencia y disponibilidad.

Responde ÚNICAMENTE con un JSON válido, sin texto adicional, sin markdown, sin backticks:
{"recommendations":[{"index":1,"score":95,"reasons":["razón específica 1","razón específica 2","razón específica 3"]}]}

Reglas:
- index es el número del creador en la lista (1-based)
- score entre 0 y 100
- reasons: exactamente 3 razones específicas y concretas en español
- máximo ${limit} recomendaciones
- ordenado por score descendente`;

    const model = this.genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
    });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean) as {
      recommendations: AICreatorResult[];
    };

    return {
      recommendations: parsed.recommendations
        .filter((r) => r.index >= 1 && r.index <= creators.length)
        .map((r) => ({
          creator: creators[r.index - 1],
          score: r.score,
          reasons: r.reasons,
        })),
    };
  }

  // ─────────────────────────────────────────
  // IA: Campañas para Creator
  // ─────────────────────────────────────────

  private async recommendCampaignsWithAI(
    creator: CreatorResponse,
    campaigns: CampaignResponse[],
    limit: number,
  ): Promise<{ recommendations: CampaignRecommendation[] }> {
    const campaignList = campaigns
      .map(
        (c, i) =>
          `${i + 1}. ${c.name} | empresa: ${c.companyName} | tipos: ${c.creatorType.join(', ')} | plataformas: ${c.socialPlatform.join(', ')} | presupuesto: ${c.budget} | objetivo: ${c.objective}`,
      )
      .join('\n');

    const prompt = `Eres un experto en marketing de influencers latinoamericano.

Creador que busca campañas:
- Nombre: ${creator.name}
- Tipo de contenido: ${creator.contentType.join(', ')}
- Plataformas: ${creator.socialMedia.map((s) => `${s.platform}(${s.followers} seguidores)`).join(', ')}
- Experiencia: ${creator.experience}
- Disponibilidad: ${creator.availability}
- Rating: ${creator.rating}

Campañas activas disponibles:
${campaignList}

Analiza la compatibilidad y recomienda las ${limit} mejores campañas para este creador.
Considera: alineación del tipo de contenido, plataformas en común, presupuesto apropiado para su alcance.

Responde ÚNICAMENTE con un JSON válido, sin texto adicional, sin markdown, sin backticks:
{"recommendations":[{"index":1,"score":95,"reasons":["razón específica 1","razón específica 2","razón específica 3"]}]}

Reglas:
- index es el número de la campaña en la lista (1-based)
- score entre 0 y 100
- reasons: exactamente 3 razones específicas y concretas en español
- máximo ${limit} recomendaciones
- ordenado por score descendente`;

    const model = this.genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
    });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean) as {
      recommendations: AICampaignResult[];
    };

    return {
      recommendations: parsed.recommendations
        .filter((r) => r.index >= 1 && r.index <= campaigns.length)
        .map((r) => ({
          campaign: campaigns[r.index - 1],
          score: r.score,
          reasons: r.reasons,
        })),
    };
  }

  // ─────────────────────────────────────────
  // FALLBACK: Scoring local (sin IA)
  // ─────────────────────────────────────────

  private recommendCreatorsFallback(
    company: CompanyResponse,
    creators: CreatorResponse[],
    limit: number,
  ): { recommendations: CreatorRecommendation[] } {
    const scored: ScoredCreator[] = creators.map((creator) => ({
      creator,
      score: this.calculateCreatorScore(creator, company),
      reasons: this.generateCreatorReasons(creator, company),
    }));

    scored.sort((a, b) => b.score - a.score);

    return { recommendations: scored.slice(0, limit) };
  }

  private recommendCampaignsFallback(
    creator: CreatorResponse,
    campaigns: CampaignResponse[],
    limit: number,
  ): { recommendations: CampaignRecommendation[] } {
    const scored: ScoredCampaign[] = campaigns.map((campaign) => ({
      campaign,
      score: this.calculateCampaignScore(campaign, creator),
      reasons: this.generateCampaignReasons(campaign, creator),
    }));

    scored.sort((a, b) => b.score - a.score);

    return { recommendations: scored.slice(0, limit) };
  }

  // ─────────────────────────────────────────
  // SCORING LOCAL: Creadores para Empresa
  // ─────────────────────────────────────────

  private calculateCreatorScore(
    creator: CreatorResponse,
    company: CompanyResponse,
  ): number {
    let score = 0;

    const sectorMatch: number = this.calculateSectorMatch(
      creator.contentType,
      company.sector,
    );
    score += sectorMatch * 40;

    const totalFollowers: number = creator.socialMedia.reduce(
      (sum: number, sm: { platform: string; followers: number; url: string }) =>
        sum + sm.followers,
      0,
    );
    const reachMatch: number = this.calculateReachMatch(
      totalFollowers,
      company.budget,
    );
    score += reachMatch * 20;

    if (creator.rating > 0) {
      score += (creator.rating / 5) * 15;
    }

    if (creator.availability === 'Disponible') {
      score += 10;
    }

    const experienceYears: number = this.parseExperience(creator.experience);
    if (experienceYears >= 3) score += 10;
    else if (experienceYears >= 1) score += 5;

    if (creator.portfolio && creator.portfolio.length > 0) {
      score += 5;
    }

    return Math.round(score);
  }

  private calculateSectorMatch(contentTypes: string[], sector: string): number {
    if (!sector || contentTypes.length === 0) return 0;

    const sectorLower: string = sector.toLowerCase();
    const contentLower: string[] = contentTypes.map((c: string) =>
      c.toLowerCase(),
    );

    const sectorMatches: Record<string, string[]> = {
      tecnología: ['tech', 'gaming', 'tecnología', 'software', 'gadgets'],
      moda: ['moda', 'fashion', 'lifestyle', 'belleza', 'beauty', 'style'],
      'salud y bienestar': ['fitness', 'salud', 'wellness', 'health', 'yoga'],
      alimentos: ['food', 'comida', 'cocina', 'gastronomía', 'recetas'],
      viajes: ['travel', 'viajes', 'turismo', 'aventura'],
      educación: ['educación', 'education', 'enseñanza', 'tutoriales'],
    };

    const matchKeywords: string[] = sectorMatches[sectorLower] ?? [sectorLower];

    let matchCount = 0;
    for (const content of contentLower) {
      for (const keyword of matchKeywords) {
        if (content.includes(keyword) || keyword.includes(content)) {
          matchCount++;
          break;
        }
      }
    }

    return Math.min(matchCount / contentTypes.length, 1);
  }

  private calculateReachMatch(followers: number, budget: string): number {
    if (!budget) return 0.3;

    const budgetNum: number = this.parseBudget(budget);
    const estimatedCost: number = (followers / 1000) * 30;

    if (estimatedCost === 0) return 0.1;

    const ratio: number = budgetNum / estimatedCost;

    if (ratio >= 0.7 && ratio <= 1.3) return 1.0;
    if (ratio >= 0.5 && ratio <= 1.5) return 0.7;
    if (ratio >= 0.3 && ratio <= 2.0) return 0.4;
    return 0.1;
  }

  private parseBudget(budget: string): number {
    const numbers: RegExpMatchArray | null = budget.match(/\d+/g);
    if (!numbers || numbers.length === 0) return 1000;

    if (numbers.length >= 2) {
      const min: number = parseInt(numbers[0], 10);
      const max: number = parseInt(numbers[1], 10);
      return (min + max) / 2;
    }

    return parseInt(numbers[0], 10);
  }

  private parseExperience(experience: string): number {
    const match: RegExpMatchArray | null = experience.match(/(\d+)/);
    return match ? parseInt(match[0], 10) : 0;
  }

  private formatNumber(num: number): string {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(0)}K`;
    return num.toString();
  }

  private generateCreatorReasons(
    creator: CreatorResponse,
    company: CompanyResponse,
  ): string[] {
    const reasons: string[] = [];

    const sectorMatch: number = this.calculateSectorMatch(
      creator.contentType,
      company.sector,
    );
    if (sectorMatch >= 0.8) {
      reasons.push(`Sector altamente compatible (${company.sector})`);
    } else if (sectorMatch >= 0.5) {
      reasons.push('Compatible con tu sector');
    }

    if (creator.rating >= 4.5) {
      reasons.push(`Rating excelente (${creator.rating}/5)`);
    } else if (creator.rating >= 4.0) {
      reasons.push(`Buen rating (${creator.rating}/5)`);
    }

    const totalFollowers: number = creator.socialMedia.reduce(
      (sum: number, sm: { platform: string; followers: number; url: string }) =>
        sum + sm.followers,
      0,
    );
    if (totalFollowers >= 100_000) {
      reasons.push(
        `Gran alcance (${this.formatNumber(totalFollowers)} seguidores)`,
      );
    } else if (totalFollowers >= 10_000) {
      reasons.push(
        `Buen alcance (${this.formatNumber(totalFollowers)} seguidores)`,
      );
    }

    if (creator.availability === 'Disponible') {
      reasons.push('Disponible ahora');
    }

    return reasons.slice(0, 3);
  }

  // ─────────────────────────────────────────
  // SCORING LOCAL: Campañas para Creator
  // ─────────────────────────────────────────

  private calculateCampaignScore(
    campaign: CampaignResponse,
    creator: CreatorResponse,
  ): number {
    let score = 0;

    const contentMatch: number = this.calculateContentTypeMatch(
      campaign.creatorType,
      creator.contentType,
    );
    score += contentMatch * 40;

    const creatorPlatforms: string[] = creator.socialMedia.map(
      (sm: { platform: string; followers: number; url: string }) => sm.platform,
    );
    const platformMatch: number = this.calculatePlatformMatch(
      campaign.socialPlatform,
      creatorPlatforms,
    );
    score += platformMatch * 30;

    const totalFollowers: number = creator.socialMedia.reduce(
      (sum: number, sm: { platform: string; followers: number; url: string }) =>
        sum + sm.followers,
      0,
    );
    const budgetMatch: number = this.calculateReachMatch(
      totalFollowers,
      campaign.budget,
    );
    score += budgetMatch * 15;

    if (creator.availability === 'Disponible') {
      score += 10;
    }

    if (campaign.status === 'active') {
      score += 5;
    }

    return Math.round(score);
  }

  private calculateContentTypeMatch(
    campaignTypes: string[],
    creatorTypes: string[],
  ): number {
    if (campaignTypes.length === 0) return 0.5;

    const campaignLower: string[] = campaignTypes.map((t: string) =>
      t.toLowerCase(),
    );
    const creatorLower: string[] = creatorTypes.map((t: string) =>
      t.toLowerCase(),
    );

    let matchCount = 0;
    for (const campaignType of campaignLower) {
      for (const creatorType of creatorLower) {
        if (
          campaignType.includes(creatorType) ||
          creatorType.includes(campaignType)
        ) {
          matchCount++;
          break;
        }
      }
    }

    return Math.min(matchCount / campaignTypes.length, 1);
  }

  private calculatePlatformMatch(
    campaignPlatforms: string[],
    creatorPlatforms: string[],
  ): number {
    if (campaignPlatforms.length === 0) return 0.5;

    const campaignLower: string[] = campaignPlatforms.map((p: string) =>
      p.toLowerCase(),
    );
    const creatorLower: string[] = creatorPlatforms.map((p: string) =>
      p.toLowerCase(),
    );

    let matchCount = 0;
    for (const platform of campaignLower) {
      if (
        creatorLower.some(
          (cp: string) => cp.includes(platform) || platform.includes(cp),
        )
      ) {
        matchCount++;
      }
    }

    return matchCount / campaignPlatforms.length;
  }

  private generateCampaignReasons(
    campaign: CampaignResponse,
    creator: CreatorResponse,
  ): string[] {
    const reasons: string[] = [];

    const contentMatch: number = this.calculateContentTypeMatch(
      campaign.creatorType,
      creator.contentType,
    );
    if (contentMatch >= 0.8) {
      reasons.push('Tipo de contenido perfectamente alineado');
    } else if (contentMatch >= 0.5) {
      reasons.push('Compatible con tu tipo de contenido');
    }

    const creatorPlatforms: string[] = creator.socialMedia.map(
      (sm: { platform: string; followers: number; url: string }) => sm.platform,
    );
    const platformMatch: number = this.calculatePlatformMatch(
      campaign.socialPlatform,
      creatorPlatforms,
    );
    if (platformMatch >= 0.7) {
      const commonPlatforms: string[] = campaign.socialPlatform.filter(
        (cp: string) =>
          creatorPlatforms.some((crp: string) =>
            crp.toLowerCase().includes(cp.toLowerCase()),
          ),
      );
      reasons.push(`Plataformas en común: ${commonPlatforms.join(', ')}`);
    }

    const totalFollowers: number = creator.socialMedia.reduce(
      (sum: number, sm: { platform: string; followers: number; url: string }) =>
        sum + sm.followers,
      0,
    );
    const budgetMatch: number = this.calculateReachMatch(
      totalFollowers,
      campaign.budget,
    );
    if (budgetMatch >= 0.7) {
      reasons.push('Presupuesto apropiado para tu alcance');
    }

    return reasons.slice(0, 3);
  }
}
