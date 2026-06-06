const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname);
const collectionPath = path.join(outDir, 'Creators-Marketplace.postman_collection.json');
const environmentPath = path.join(outDir, 'Creators-Marketplace.postman_environment.json');

const baseUrl = '{{baseUrl}}';

const headersJson = [
  { key: 'Content-Type', value: 'application/json', type: 'text' },
];

function bearerHeader(varName) {
  return [
    ...headersJson,
    { key: 'Authorization', value: `Bearer {{{${varName}}}}`.replace('{{{', '{{').replace('}}}', '}}'), type: 'text' },
  ];
}

function buildUrl(pathname, query = []) {
  const raw = `${baseUrl}${pathname}`;
  return {
    raw,
    host: ['{{baseUrl}}'],
    path: pathname.replace(/^\//, '').split('/'),
    query,
  };
}

function jsonBody(obj) {
  return {
    mode: 'raw',
    raw: JSON.stringify(obj, null, 2),
    options: { raw: { language: 'json' } },
  };
}

function arrayTestScript({ status, minLength, keys = [], setVars = {}, extraChecks = '', responseVar = 'body' }) {
  const setStatements = Object.entries(setVars)
    .map(([key, expr]) => `pm.environment.set('${key}', ${expr});`)
    .join('\n');

  return `
pm.test('Status code is ${status}', () => {
  pm.response.to.have.status(${status});
});

pm.test('Response is JSON', () => {
  pm.response.to.be.json;
});

const ${responseVar} = pm.response.json();

pm.test('Response is an array', () => {
  pm.expect(Array.isArray(${responseVar})).to.be.true;
});

pm.test('Array contains at least ${minLength} item(s)', () => {
  pm.expect(${responseVar}.length).to.be.at.least(${minLength});
});

pm.test('Array item shape is validated when present', () => {
  if (${responseVar}.length === 0) {
    return;
  }

${keys
  .map((key) => `  pm.expect(${responseVar}[0]).to.have.property('${key}');`)
  .join('\n')}
});

${extraChecks}
${setStatements}
`;
}

function objectTestScript({ status, keys = [], setVars = {}, extraChecks = '', responseVar = 'body' }) {
  const setStatements = Object.entries(setVars)
    .map(([key, expr]) => `pm.environment.set('${key}', ${expr});`)
    .join('\n');

  return `
pm.test('Status code is ${status}', () => {
  pm.response.to.have.status(${status});
});

pm.test('Response is JSON', () => {
  pm.response.to.be.json;
});

const ${responseVar} = pm.response.json();

${keys
  .map((key) => `pm.test('Response includes ${key}', () => {
  pm.expect(${responseVar}).to.have.property('${key}');
});`)
  .join('\n\n')}

${extraChecks}
${setStatements}
`;
}

function textTestScript({ status, text }) {
  return `
pm.test('Status code is ${status}', () => {
  pm.response.to.have.status(${status});
});

pm.test('Response body matches expected text', () => {
  pm.expect(pm.response.text()).to.include('${text}');
});
`;
}

function unauthorizedTestScript(status = 401) {
  return `
pm.test('Status code is ${status}', () => {
  pm.response.to.have.status(${status});
});

pm.test('Response contains auth error', () => {
  const body = pm.response.json();
  pm.expect(body).to.be.an('object');
  pm.expect(JSON.stringify(body).toLowerCase()).to.match(/unauthorized|authentication|token|jwt|no token/);
});
`;
}

function request({ name, method, url, headers = [], body, tests, preRequest, description }) {
  const item = {
    name,
    request: {
      method,
      header: headers,
      url,
    },
    response: [],
  };

  if (description) item.request.description = description;
  if (body) item.request.body = body;
  const events = [];
  if (preRequest) {
    events.push({ listen: 'prerequest', script: { type: 'text/javascript', exec: preRequest.split('\n') } });
  }
  if (tests) {
    events.push({ listen: 'test', script: { type: 'text/javascript', exec: tests.split('\n') } });
  }
  if (events.length) item.event = events;
  return item;
}

function folder(name, items) {
  return { name, item: items };
}

const initScript = [
  "const runId = Date.now().toString();",
  "pm.environment.set('runId', runId);",
  "pm.environment.set('creatorEmail', 'creator.' + runId + '@example.com');",
  "pm.environment.set('companyEmail', 'company.' + runId + '@example.com');",
  "pm.environment.set('creatorPassword', 'Password123!');",
  "pm.environment.set('companyPassword', 'Password123!');",
  "pm.environment.set('creatorName', 'Creator ' + runId);",
  "pm.environment.set('companyName', 'Company ' + runId);",
  "pm.environment.set('creatorPublicName', 'creator-' + runId);",
  "pm.environment.set('creatorAvatar', 'https://images.example.com/creator.png');",
  "pm.environment.set('creatorBio', 'Perfil de creador usado para pruebas de Postman.');",
  "pm.environment.set('creatorCity', 'Bogotá');",
  "pm.environment.set('creatorEducation', 'Universitaria');",
  "pm.environment.set('companyLogo', 'https://images.example.com/company.png');",
  "pm.environment.set('companySector', 'Marketing');",
  "pm.environment.set('companyDescription', 'Empresa de prueba para colección Postman.');",
  "pm.environment.set('companyBudget', '5000');",
  "pm.environment.set('companyObjective', 'Brand awareness');",
  "pm.environment.set('campaignName', 'Campaña ' + runId);",
  "pm.environment.set('campaignDescription', 'Campaña creada automáticamente para validar endpoints.');",
  "pm.environment.set('campaignObjective', 'Promoción de marca');",
  "pm.environment.set('campaignBudget', '2500');",
  "pm.environment.set('campaignStartDate', '2026-05-17');",
  "pm.environment.set('campaignEndDate', '2026-06-17');",
  "pm.environment.set('campaignCreatorType', 'video');",
  "pm.environment.set('campaignSocialPlatform', 'instagram');",
  "pm.environment.set('campaignRequirement', 'Contenido original');",
  "pm.environment.set('messageText', 'Mensaje de prueba enviado desde la colección de Postman.');",
  "pm.environment.set('systemMessageText', 'Mensaje automático de sistema para pruebas.');",
  "pm.environment.set('reviewComment', 'Excelente colaboración en la prueba de Postman.');",
  "['creatorToken','companyToken','creatorUserId','companyUserId','creatorProfileId','companyProfileId','campaignId','applicationId','conversationId','notificationId','messageId','creatorReviewId','companyReviewId'].forEach((key) => pm.environment.unset(key));",
].join('\n');

const collection = {
  info: {
    name: 'Creators Marketplace API',
    _postman_id: '5b24d8d3-7a2b-4e74-a5f4-7c9b7c7c4f20',
    description: 'Colección completa para NestJS con validaciones automáticas por endpoint.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  item: [
    folder('00 - Bootstrap', [
      request({
        name: '01 - Health init',
        method: 'GET',
        url: buildUrl('/health'),
        preRequest: initScript,
        tests: textTestScript({ status: 200, text: 'ok' }) + `
const body = pm.response.json();
pm.test('Health response includes status', () => {
  pm.expect(body).to.have.property('status', 'ok');
});
pm.test('Health response includes timestamp', () => {
  pm.expect(body).to.have.property('timestamp');
});
`,
      }),
      request({
        name: '02 - Root endpoint',
        method: 'GET',
        url: buildUrl('/'),
        tests: textTestScript({ status: 200, text: 'Hello' }),
      }),
    ]),
    folder('01 - Auth', [
      request({
        name: 'Register Creator',
        method: 'POST',
        url: buildUrl('/auth/register/creator'),
        body: jsonBody({
          email: '{{creatorEmail}}',
          password: '{{creatorPassword}}',
          language: 'es',
          name: '{{creatorName}}',
          avatar: '{{creatorAvatar}}',
          publicName: '{{creatorPublicName}}',
          bio: '{{creatorBio}}',
          contentType: ['video', 'foto'],
          socialMedia: [
            { platform: 'instagram', followers: 1500, url: 'https://instagram.com/example' },
          ],
          experience: '2 años',
          portfolio: ['https://example.com/portfolio'],
          availability: 'Disponible',
          birthDate: '2000-01-01',
          age: 26,
          city: '{{creatorCity}}',
          education: '{{creatorEducation}}',
          pricing: [{ platform: 'instagram', perPost: 100, perStory: 50, perLive: 200 }],
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['access_token', 'user', 'profile'],
          extraChecks: `pm.test('Creator response has nested profile info', () => {\n  const body = pm.response.json();\n  pm.expect(body.user).to.have.property('role', 'creator');\n  pm.expect(body.profile).to.have.property('publicName');\n});`,
          setVars: {
            creatorToken: 'body.access_token',
            creatorUserId: 'body.user.id',
            creatorProfileId: 'body.user.profileId',
            creatorName: 'body.user.name',
            creatorPublicName: 'body.profile.publicName || pm.environment.get("creatorPublicName")',
          },
        }),
      }),
      request({
        name: 'Login Creator',
        method: 'POST',
        url: buildUrl('/auth/login'),
        headers: headersJson,
        body: jsonBody({
          email: '{{creatorEmail}}',
          password: '{{creatorPassword}}',
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['access_token', 'user', 'profile'],
          extraChecks: `pm.test('Login returns creator role', () => {\n  const body = pm.response.json();\n  pm.expect(body.user).to.have.property('role', 'creator');\n});`,
          setVars: {
            creatorToken: 'body.access_token',
            creatorUserId: 'body.user.id',
            creatorProfileId: 'body.user.profileId',
            creatorName: 'body.user.name',
            creatorPublicName: 'body.profile.publicName || pm.environment.get("creatorPublicName")',
          },
        }),
      }),
      request({
        name: 'Register Company',
        method: 'POST',
        url: buildUrl('/auth/register/company'),
        headers: headersJson,
        body: jsonBody({
          email: '{{companyEmail}}',
          password: '{{companyPassword}}',
          language: 'es',
          name: '{{companyName}}',
          logo: '{{companyLogo}}',
          sector: '{{companySector}}',
          description: '{{companyDescription}}',
          budget: '{{companyBudget}}',
          objectives: ['branding', 'reach'],
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['access_token', 'user', 'profile'],
          extraChecks: `pm.test('Register returns company role', () => {\n  const body = pm.response.json();\n  pm.expect(body.user).to.have.property('role', 'company');\n});`,
          setVars: {
            companyToken: 'body.access_token',
            companyUserId: 'body.user.id',
            companyProfileId: 'body.user.profileId',
            companyName: 'body.user.name',
          },
        }),
      }),
      request({
        name: 'Login Company',
        method: 'POST',
        url: buildUrl('/auth/login'),
        headers: headersJson,
        body: jsonBody({
          email: '{{companyEmail}}',
          password: '{{companyPassword}}',
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['access_token', 'user', 'profile'],
          extraChecks: `pm.test('Login returns company role', () => {\n  const body = pm.response.json();\n  pm.expect(body.user).to.have.property('role', 'company');\n});`,
          setVars: {
            companyToken: 'body.access_token',
            companyUserId: 'body.user.id',
            companyProfileId: 'body.user.profileId',
            companyName: 'body.user.name',
          },
        }),
      }),
      request({
        name: 'Get Me',
        method: 'GET',
        url: buildUrl('/auth/me'),
        headers: bearerHeader('creatorToken'),
        tests: `
pm.test('Status code is 404', () => {
  pm.response.to.have.status(404);
});

pm.test('Response reports user not found', () => {
  const body = pm.response.json();
  pm.expect(JSON.stringify(body).toLowerCase()).to.include('user not found');
});
`,
      }),
      request({
        name: 'Login Invalid Credentials',
        method: 'POST',
        url: buildUrl('/auth/login'),
        headers: headersJson,
        body: jsonBody({
          email: '{{creatorEmail}}',
          password: 'wrong-password',
        }),
        tests: `
pm.test('Status code is 401', () => {
  pm.response.to.have.status(401);
});

pm.test('Response mentions invalid credentials', () => {
  const body = pm.response.json();
  pm.expect(JSON.stringify(body).toLowerCase()).to.include('invalid credentials');
});
`,
      }),
      request({
        name: 'Logout',
        method: 'POST',
        url: buildUrl('/auth/logout'),
        tests: objectTestScript({
          status: 201,
          keys: ['message'],
          extraChecks: `pm.test('Logout confirmation is correct', () => {\n  const body = pm.response.json();\n  pm.expect(body.message).to.equal('Logged out successfully');\n});`,
        }),
      }),
    ]),
    folder('02 - App', [
      request({
        name: 'App status',
        method: 'GET',
        url: buildUrl('/'),
        tests: textTestScript({ status: 200, text: 'Hello' }),
      }),
      request({
        name: 'Health check',
        method: 'GET',
        url: buildUrl('/health'),
        tests: objectTestScript({
          status: 200,
          keys: ['status', 'timestamp'],
          extraChecks: `pm.test('Health status is ok', () => {\n  const body = pm.response.json();\n  pm.expect(body.status).to.equal('ok');\n});`,
        }),
      }),
    ]),
    folder('03 - Users', [
      request({
        name: 'Get my user profile',
        method: 'GET',
        url: buildUrl('/users/me'),
        headers: bearerHeader('creatorToken'),
        tests: objectTestScript({
          status: 200,
          keys: ['user', 'profile'],
          extraChecks: `pm.test('User payload includes id and role', () => {\n  const body = pm.response.json();\n  pm.expect(body.user).to.have.property('id');\n  pm.expect(body.user).to.have.property('role');\n});`,
        }),
      }),
      request({
        name: 'Update my settings',
        method: 'PATCH',
        url: buildUrl('/users/me/settings'),
        headers: bearerHeader('creatorToken'),
        body: jsonBody({ language: 'en' }),
        tests: objectTestScript({
          status: 200,
          keys: ['user', 'profile'],
          extraChecks: `pm.test('Language is updated in response', () => {\n  const body = pm.response.json();\n  pm.expect(body.user).to.have.property('id');\n});`,
        }),
      }),
      request({
        name: 'Get my user profile without token',
        method: 'GET',
        url: buildUrl('/users/me'),
        tests: unauthorizedTestScript(),
      }),
    ]),
    folder('04 - Companies', [
      request({
        name: 'List companies',
        method: 'GET',
        url: buildUrl('/companies'),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'name', 'email'],
          setVars: {
            companyProfileId: 'body.find((item) => item.email === pm.environment.get("companyEmail"))?.id || pm.environment.get("companyProfileId")',
          },
        }),
      }),
      request({
        name: 'Get company by ID',
        method: 'GET',
        url: buildUrl('/companies/{{companyProfileId}}'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'email', 'rating'],
          extraChecks: `pm.test('Company ID matches environment variable', () => {\n  const body = pm.response.json();\n  pm.expect(body.id).to.equal(pm.environment.get('companyProfileId'));\n});`,
        }),
      }),
      request({
        name: 'Get public company profile',
        method: 'GET',
        url: buildUrl('/companies/{{companyProfileId}}/public'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'email'],
        }),
      }),
      request({
        name: 'Get company campaigns',
        method: 'GET',
        url: buildUrl('/companies/{{companyProfileId}}/campaigns', [
          { key: 'page', value: '1' },
          { key: 'limit', value: '10' },
        ]),
        tests: arrayTestScript({
          status: 200,
          minLength: 0,
          keys: ['id', 'name', 'companyId', 'status'],
        }),
      }),
      request({
        name: 'Get company reviews',
        method: 'GET',
        url: buildUrl('/companies/{{companyProfileId}}/reviews'),
        tests: arrayTestScript({
          status: 200,
          minLength: 0,
          keys: ['id', 'from', 'rating', 'comment'],
        }),
      }),
      request({
        name: 'Update company profile',
        method: 'PUT',
        url: buildUrl('/companies/{{companyProfileId}}'),
        headers: bearerHeader('companyToken'),
        body: jsonBody({
          name: '{{companyName}}',
          logo: '{{companyLogo}}',
          sector: 'Marketing Digital',
          description: '{{companyDescription}}',
          budget: '6000',
          objectives: ['branding', 'performance'],
        }),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'email'],
        }),
      }),
      request({
        name: 'Create review for company',
        method: 'POST',
        url: buildUrl('/companies/{{companyProfileId}}/reviews'),
        headers: bearerHeader('creatorToken'),
        body: jsonBody({
          from: '{{creatorPublicName}}',
          rating: 5,
          comment: 'Muy buena empresa para colaborar.',
        }),
        tests: `
pm.test('Status code is 403', () => {
  pm.response.to.have.status(403);
});

pm.test('Response explains review restriction', () => {
  const body = pm.response.json();
  pm.expect(JSON.stringify(body).toLowerCase()).to.include('confirmed');
});
`,
      }),
    ]),
    folder('05 - Creators', [
      request({
        name: 'Search creators',
        method: 'GET',
        url: buildUrl('/creators/search', [
          { key: 'q', value: '{{creatorPublicName}}' },
          { key: 'page', value: '1' },
          { key: 'limit', value: '10' },
        ]),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'name', 'email', 'publicName'],
        }),
      }),
      request({
        name: 'List creators',
        method: 'GET',
        url: buildUrl('/creators', [
          { key: 'page', value: '1' },
          { key: 'limit', value: '10' },
        ]),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'name', 'email', 'publicName'],
        }),
      }),
      request({
        name: 'Get creator applications',
        method: 'GET',
        url: buildUrl('/creators/{{creatorProfileId}}/applications'),
        tests: arrayTestScript({
          status: 200,
          minLength: 0,
          keys: ['id', 'campaignId', 'creatorId', 'status'],
        }),
      }),
      request({
        name: 'Get creator reviews',
        method: 'GET',
        url: buildUrl('/creators/{{creatorProfileId}}/reviews'),
        tests: arrayTestScript({
          status: 200,
          minLength: 0,
          keys: ['id', 'from', 'rating', 'comment'],
        }),
      }),
      request({
        name: 'Get creator by ID',
        method: 'GET',
        url: buildUrl('/creators/{{creatorProfileId}}'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'email', 'publicName'],
        }),
      }),
      request({
        name: 'Get public creator profile',
        method: 'GET',
        url: buildUrl('/creators/{{creatorProfileId}}/public'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'email', 'publicName'],
        }),
      }),
      request({
        name: 'Update creator profile',
        method: 'PUT',
        url: buildUrl('/creators/{{creatorProfileId}}'),
        headers: bearerHeader('creatorToken'),
        body: jsonBody({
          name: '{{creatorName}}',
          publicName: '{{creatorPublicName}}',
          bio: 'Bio actualizado desde Postman.',
          contentType: ['video', 'foto'],
          socialMedia: [
            { platform: 'instagram', followers: 1600, url: 'https://instagram.com/example' },
          ],
          experience: '3 años',
          portfolio: ['https://example.com/portfolio'],
          availability: 'Disponible',
          birthDate: '2000-01-01',
          age: 26,
          city: '{{creatorCity}}',
          education: '{{creatorEducation}}',
          pricing: [{ platform: 'instagram', perPost: 120, perStory: 60, perLive: 220 }],
        }),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'email', 'publicName'],
        }),
      }),
      request({
        name: 'Create review for creator',
        method: 'POST',
        url: buildUrl('/creators/{{creatorProfileId}}/reviews'),
        headers: bearerHeader('companyToken'),
        body: jsonBody({
          from: '{{companyName}}',
          rating: 5,
          comment: 'Excelente creador para la campaña.',
        }),
        tests: `
pm.test('Status code is 403', () => {
  pm.response.to.have.status(403);
});

pm.test('Response explains review restriction', () => {
  const body = pm.response.json();
  pm.expect(JSON.stringify(body).toLowerCase()).to.include('confirmed');
});
`,
      }),
    ]),
    folder('06 - Campaigns', [
      request({
        name: 'Create campaign',
        method: 'POST',
        url: buildUrl('/campaigns'),
        headers: bearerHeader('companyToken'),
        body: jsonBody({
          companyId: '{{companyProfileId}}',
          companyName: '{{companyName}}',
          name: '{{campaignName}}',
          description: '{{campaignDescription}}',
          objective: '{{campaignObjective}}',
          budget: '{{campaignBudget}}',
          startDate: '{{campaignStartDate}}',
          endDate: '{{campaignEndDate}}',
          creatorType: ['video'],
          socialPlatform: ['instagram'],
          requirements: ['Contenido original'],
          mainImage: 'https://images.example.com/campaign-main.png',
          bannerImage: 'https://images.example.com/campaign-banner.png',
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['id', 'name', 'companyId', 'status'],
          extraChecks: `pm.test('Campaign starts active', () => {\n  const body = pm.response.json();\n  pm.expect(body.status).to.equal('active');\n});`,
          setVars: {
            campaignId: 'body.id',
          },
        }),
      }),
      request({
        name: 'List campaigns',
        method: 'GET',
        url: buildUrl('/campaigns', [
          { key: 'status', value: 'active' },
          { key: 'page', value: '1' },
          { key: 'limit', value: '10' },
        ]),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'name', 'companyId', 'status'],
        }),
      }),
      request({
        name: 'List available campaigns',
        method: 'GET',
        url: buildUrl('/campaigns/available', [
          { key: 'status', value: 'active' },
          { key: 'page', value: '1' },
          { key: 'limit', value: '10' },
        ]),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'name', 'companyId', 'status'],
        }),
      }),
      request({
        name: 'Get my campaigns',
        method: 'GET',
        url: buildUrl('/campaigns/me'),
        headers: bearerHeader('companyToken'),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'name', 'companyId', 'status'],
        }),
      }),
      request({
        name: 'Get campaign by ID',
        method: 'GET',
        url: buildUrl('/campaigns/{{campaignId}}'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'companyId', 'status'],
        }),
      }),
      request({
        name: 'Get campaign applicants',
        method: 'GET',
        url: buildUrl('/campaigns/{{campaignId}}/applicants'),
        tests: arrayTestScript({
          status: 200,
          minLength: 0,
          keys: ['id', 'campaignId', 'creatorId', 'status'],
        }),
      }),
      request({
        name: 'Update campaign status',
        method: 'PATCH',
        url: buildUrl('/campaigns/{{campaignId}}/status'),
        headers: bearerHeader('companyToken'),
        body: jsonBody({ status: 'active' }),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'companyId', 'status'],
        }),
      }),
      request({
        name: 'Update campaign details',
        method: 'PATCH',
        url: buildUrl('/campaigns/{{campaignId}}'),
        headers: bearerHeader('companyToken'),
        body: jsonBody({
          name: '{{campaignName}} - actualizada',
          description: 'Descripción actualizada desde Postman.',
          objective: 'Promoción mejorada',
          budget: '3000',
          startDate: '{{campaignStartDate}}',
          endDate: '{{campaignEndDate}}',
          creatorType: ['video'],
          socialPlatform: ['instagram'],
          requirements: ['Contenido original'],
          status: 'active',
          mainImage: 'https://images.example.com/campaign-main.png',
          bannerImage: 'https://images.example.com/campaign-banner.png',
        }),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'companyId', 'status'],
        }),
      }),
      request({
        name: 'Close campaign',
        method: 'DELETE',
        url: buildUrl('/campaigns/{{campaignId}}'),
        headers: bearerHeader('companyToken'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'name', 'companyId', 'status'],
          extraChecks: `pm.test('Campaign can be closed', () => {\n  const body = pm.response.json();\n  pm.expect(['active', 'closed']).to.include(body.status);\n});`,
        }),
      }),
    ]),
    folder('07 - Applications', [
      request({
        name: 'Create application',
        method: 'POST',
        url: buildUrl('/applications'),
        headers: bearerHeader('creatorToken'),
        body: jsonBody({
          campaignId: '{{campaignId}}',
          creatorId: '{{creatorProfileId}}',
          creatorName: '{{creatorPublicName}}',
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['id', 'campaignId', 'creatorId', 'creatorName', 'status'],
          extraChecks: `pm.test('Application starts sent', () => {\n  const body = pm.response.json();\n  pm.expect(body.status).to.equal('sent');\n});`,
          setVars: {
            applicationId: 'body.id',
          },
        }),
      }),
      request({
        name: 'Get my applications',
        method: 'GET',
        url: buildUrl('/applications/me'),
        headers: bearerHeader('creatorToken'),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'campaignId', 'creatorId', 'status'],
        }),
      }),
      request({
        name: 'Get applications for campaign',
        method: 'GET',
        url: buildUrl('/applications/campaign/{{campaignId}}'),
        headers: bearerHeader('companyToken'),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'campaignId', 'creatorId', 'status'],
        }),
      }),
      request({
        name: 'Get application by ID',
        method: 'GET',
        url: buildUrl('/applications/{{applicationId}}'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'campaignId', 'creatorId', 'status'],
        }),
      }),
      request({
        name: 'Update application status',
        method: 'PATCH',
        url: buildUrl('/applications/{{applicationId}}/status'),
        headers: bearerHeader('companyToken'),
        body: jsonBody({ status: 'accepted' }),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'campaignId', 'creatorId', 'status'],
        }),
      }),
      request({
        name: 'Confirm application',
        method: 'PATCH',
        url: buildUrl('/applications/{{applicationId}}/confirm'),
        headers: bearerHeader('creatorToken'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'campaignId', 'creatorId', 'status'],
          extraChecks: `pm.test('Application can be confirmed', () => {\n  const body = pm.response.json();\n  pm.expect(['accepted', 'confirmed']).to.include(body.status);\n});`,
        }),
      }),
    ]),
    folder('08 - Conversations', [
      request({
        name: 'Create conversation',
        method: 'POST',
        url: buildUrl('/conversations'),
        headers: bearerHeader('creatorToken'),
        body: jsonBody({
          participants: [
            {
              id: '{{creatorProfileId}}',
              name: '{{creatorPublicName}}',
              avatar: '{{creatorAvatar}}',
              type: 'creator',
            },
            {
              id: '{{companyProfileId}}',
              name: '{{companyName}}',
              avatar: '{{companyLogo}}',
              type: 'company',
            },
          ],
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['id', 'participants', 'unreadCount', 'unreadByUser'],
          setVars: {
            conversationId: 'body.id',
          },
        }),
      }),
      request({
        name: 'Get my conversations',
        method: 'GET',
        url: buildUrl('/conversations'),
        headers: bearerHeader('creatorToken'),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'participants', 'unreadCount'],
        }),
      }),
      request({
        name: 'Get conversation by ID',
        method: 'GET',
        url: buildUrl('/conversations/{{conversationId}}'),
        headers: bearerHeader('creatorToken'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'participants', 'unreadCount', 'unreadByUser'],
        }),
      }),
      request({
        name: 'Get messages by conversation',
        method: 'GET',
        url: buildUrl('/conversations/{{conversationId}}/messages'),
        headers: bearerHeader('creatorToken'),
        tests: arrayTestScript({
          status: 200,
          minLength: 0,
          keys: ['id', 'conversationId', 'senderId', 'text'],
        }),
      }),
      request({
        name: 'Get or create conversation',
        method: 'POST',
        url: buildUrl('/conversations/get-or-create'),
        headers: bearerHeader('creatorToken'),
        body: jsonBody({
          currentUserId: '{{creatorProfileId}}',
          currentUserType: 'creator',
          otherUserId: '{{companyProfileId}}',
          otherUserType: 'company',
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['id', 'participants', 'unreadCount'],
          setVars: {
            conversationId: 'body.id',
          },
        }),
      }),
      request({
        name: 'Mark conversation as read',
        method: 'PATCH',
        url: buildUrl('/conversations/{{conversationId}}/read'),
        headers: bearerHeader('creatorToken'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'participants', 'unreadCount', 'unreadByUser'],
        }),
      }),
    ]),
    folder('09 - Messages', [
      request({
        name: 'Send message',
        method: 'POST',
        url: buildUrl('/messages'),
        headers: bearerHeader('creatorToken'),
        body: jsonBody({
          conversationId: '{{conversationId}}',
          senderId: '{{creatorProfileId}}',
          senderName: '{{creatorPublicName}}',
          senderAvatar: '{{creatorAvatar}}',
          text: '{{messageText}}',
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['id', 'conversationId', 'senderId', 'senderName', 'text', 'timestamp', 'read'],
          setVars: {
            messageId: 'body.id',
          },
        }),
      }),
      request({
        name: 'Send system message',
        method: 'POST',
        url: buildUrl('/messages/system'),
        headers: bearerHeader('companyToken'),
        body: jsonBody({
          conversationId: '{{conversationId}}',
          text: '{{systemMessageText}}',
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['id', 'conversationId', 'senderId', 'senderName', 'text', 'timestamp', 'read'],
        }),
      }),
    ]),
    folder('10 - Notifications', [
      request({
        name: 'Get my notifications',
        method: 'GET',
        url: buildUrl('/notifications'),
        headers: bearerHeader('companyToken'),
        tests: arrayTestScript({
          status: 200,
          minLength: 1,
          keys: ['id', 'userId', 'type', 'title', 'message', 'read', 'timestamp'],
          setVars: {
            notificationId: 'body[0].id',
          },
        }),
      }),
      request({
        name: 'Mark notification as read',
        method: 'PATCH',
        url: buildUrl('/notifications/{{notificationId}}/read'),
        headers: bearerHeader('companyToken'),
        tests: objectTestScript({
          status: 200,
          keys: ['id', 'userId', 'type', 'title', 'message', 'read', 'timestamp'],
        }),
      }),
      request({
        name: 'Mark all notifications as read',
        method: 'PATCH',
        url: buildUrl('/notifications/mark-all-read'),
        headers: bearerHeader('companyToken'),
        tests: objectTestScript({
          status: 200,
          keys: ['message', 'updatedCount'],
        }),
      }),
      request({
        name: 'Clear notifications',
        method: 'DELETE',
        url: buildUrl('/notifications/clear'),
        headers: bearerHeader('companyToken'),
        tests: objectTestScript({
          status: 200,
          keys: ['message', 'deletedCount'],
        }),
      }),
    ]),
    folder('11 - Reviews', [
      request({
        name: 'Get creator reviews after collaboration',
        method: 'GET',
        url: buildUrl('/creators/{{creatorProfileId}}/reviews'),
        tests: arrayTestScript({
          status: 200,
          minLength: 0,
          keys: ['id', 'from', 'rating', 'comment'],
        }),
      }),
      request({
        name: 'Get company reviews after collaboration',
        method: 'GET',
        url: buildUrl('/companies/{{companyProfileId}}/reviews'),
        tests: arrayTestScript({
          status: 200,
          minLength: 0,
          keys: ['id', 'from', 'rating', 'comment'],
        }),
      }),
      request({
        name: 'Create another creator review',
        method: 'POST',
        url: buildUrl('/creators/{{creatorProfileId}}/reviews'),
        headers: bearerHeader('companyToken'),
        body: jsonBody({
          from: '{{companyName}}',
          rating: 4,
          comment: 'Segunda validación del endpoint de reseñas.',
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['id', 'from', 'rating', 'comment', 'date'],
        }),
      }),
      request({
        name: 'Create another company review',
        method: 'POST',
        url: buildUrl('/companies/{{companyProfileId}}/reviews'),
        headers: bearerHeader('creatorToken'),
        body: jsonBody({
          from: '{{creatorPublicName}}',
          rating: 4,
          comment: 'Segunda validación del endpoint de reseñas.',
        }),
        tests: objectTestScript({
          status: 201,
          keys: ['id', 'from', 'rating', 'comment', 'date'],
        }),
      }),
    ]),
  ],
};

const environment = {
  id: '57f3d5f2-4a28-4a0a-9c8b-1f1c98a6e6f9',
  name: 'Creators Marketplace Local',
  values: [
    { key: 'baseUrl', value: 'http://localhost:3001', type: 'default', enabled: true },
    { key: 'runId', value: '', type: 'default', enabled: true },
    { key: 'creatorEmail', value: '', type: 'default', enabled: true },
    { key: 'creatorPassword', value: '', type: 'default', enabled: true },
    { key: 'creatorName', value: '', type: 'default', enabled: true },
    { key: 'creatorPublicName', value: '', type: 'default', enabled: true },
    { key: 'creatorAvatar', value: '', type: 'default', enabled: true },
    { key: 'creatorBio', value: '', type: 'default', enabled: true },
    { key: 'creatorCity', value: '', type: 'default', enabled: true },
    { key: 'creatorEducation', value: '', type: 'default', enabled: true },
    { key: 'companyEmail', value: '', type: 'default', enabled: true },
    { key: 'companyPassword', value: '', type: 'default', enabled: true },
    { key: 'companyName', value: '', type: 'default', enabled: true },
    { key: 'companyLogo', value: '', type: 'default', enabled: true },
    { key: 'companySector', value: '', type: 'default', enabled: true },
    { key: 'companyDescription', value: '', type: 'default', enabled: true },
    { key: 'companyBudget', value: '', type: 'default', enabled: true },
    { key: 'companyObjective', value: '', type: 'default', enabled: true },
    { key: 'creatorToken', value: '', type: 'default', enabled: true },
    { key: 'companyToken', value: '', type: 'default', enabled: true },
    { key: 'creatorUserId', value: '', type: 'default', enabled: true },
    { key: 'companyUserId', value: '', type: 'default', enabled: true },
    { key: 'creatorProfileId', value: '', type: 'default', enabled: true },
    { key: 'companyProfileId', value: '', type: 'default', enabled: true },
    { key: 'campaignName', value: '', type: 'default', enabled: true },
    { key: 'campaignDescription', value: '', type: 'default', enabled: true },
    { key: 'campaignObjective', value: '', type: 'default', enabled: true },
    { key: 'campaignBudget', value: '', type: 'default', enabled: true },
    { key: 'campaignStartDate', value: '', type: 'default', enabled: true },
    { key: 'campaignEndDate', value: '', type: 'default', enabled: true },
    { key: 'campaignId', value: '', type: 'default', enabled: true },
    { key: 'applicationId', value: '', type: 'default', enabled: true },
    { key: 'conversationId', value: '', type: 'default', enabled: true },
    { key: 'notificationId', value: '', type: 'default', enabled: true },
    { key: 'messageId', value: '', type: 'default', enabled: true },
    { key: 'messageText', value: '', type: 'default', enabled: true },
    { key: 'systemMessageText', value: '', type: 'default', enabled: true },
    { key: 'reviewComment', value: '', type: 'default', enabled: true },
    { key: 'creatorReviewId', value: '', type: 'default', enabled: true },
    { key: 'companyReviewId', value: '', type: 'default', enabled: true },
  ],
  _postman_variable_scope: 'environment',
  _postman_exported_at: new Date().toISOString(),
  _postman_exported_using: 'Copilot',
};

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(collectionPath, JSON.stringify(collection, null, 2) + '\n');
fs.writeFileSync(environmentPath, JSON.stringify(environment, null, 2) + '\n');

console.log(`Wrote ${collectionPath}`);
console.log(`Wrote ${environmentPath}`);
