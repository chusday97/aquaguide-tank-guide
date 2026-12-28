import { chromium } from 'playwright';

async function run() {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  const page = await context.newPage();
  
  // Set localStorage with an active aquarium
  await page.addInitScript(() => {
    const initialAquarium = {
      id: 'default-tank-1',
      name: '我的鱼缸 1',
      type: 'planted',
      capacity: 64,
      length: 60,
      width: 30,
      height: 36,
      targetTemperature: 25,
      waterType: 'freshwater',
      parameters: { ph: 6.8, hardness: 6, temperature: 25 },
      equipment: ['filterHangOn', 'heater'],
      plants: [],
      fish: [],
      createdAt: new Date().toISOString()
    };
    const state = {
      version: 1,
      currentAquariumId: 'default-tank-1',
      aquariums: [initialAquarium],
      wishlist: [],
      dismissedRecommendations: [],
      diagnosisRecords: [],
      compatibilityRecords: [],
      riskOverrideRecords: [],
      deceasedRecords: [],
      feedingRecords: [],
      observationRecords: [],
      careEvents: [
        {
          id: 'ev-1',
          aquariumId: 'default-tank-1',
          eventType: 'setup',
          title: '建立鱼缸',
          payload: {},
          occurredAt: new Date().toISOString(),
          isInferred: false
        }
      ],
      riskReminderState: {},
      onboarding: {
        status: 'completed',
        aquariumConfigured: true,
        primaryGoal: 'start_aquarium'
      },
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem('aquarium_app_state_v1', JSON.stringify(state));
    localStorage.setItem('aquaguide:onboarding:completed', 'true');
    localStorage.setItem('aquaguide:onboarding:dismissed', 'true');
  });

  await page.goto('http://localhost:3000/aquarium', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);

  await page.screenshot({ path: '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/aquarium_option_a_verified.png' });
  await browser.close();
  console.log('Successfully captured aquarium_option_a_verified.png with active tank');
}

run().catch(console.error);
