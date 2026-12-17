export function guideReply(q){
  const answers=[
    [/callrecap|calls? summ/i,'CallRecap turns field calls into searchable Salesforce notes with Android and Python.'],
    [/scan save|business card|scanner/i,'The card scanner extracts contact fields from a photo. You review the result before saving it to Salesforce.'],
    [/floodctrlpulse|device monitor/i,'The device dashboard shows IoT readings by site and distinguishes missing readings from zero.'],
    [/dss|decision support/i,'The decision support work involved Python, PostgreSQL access rules and tests using simulated sensor readings.'],
    [/flowvia/i,'Flowvia is an offline planner for tasks, habits and journals built with React Native and Expo.'],
    [/vividh/i,'Harsh founded VIVIDH, a university media club. Its website supports event galleries, media uploads and member administration.'],
    [/contact|mail|hire|offer|reach|connect/i,'Use the contact section or email harshvardhansingh.ds@gmail.com.'],
    [/skill|tech|code|python|stack/i,'Harsh works with Python, FastAPI, SQL, React, Azure and Salesforce. He uses AI coding tools and tests the results on real devices.'],
    [/education|college|university|study|degree/i,'Harsh studies Computer Science with a Data Science specialisation at Lamrin Tech Skills University, class of 2027.'],
    [/studio|draw|whiteboard|sketch/i,'Open Studio, draw or type a message, then choose Launch into orbit to turn it into a constellation. Your drawing stays in this browser.'],
    [/work|experience|cosmos|intern/i,'Harsh joined Cosmos Pumps as an IT intern in August 2026. He builds internal apps and troubleshoots user issues.'],
    [/project|app|flowvia|vividh|ai/i,'Explore Scan Save, CallRecap, FloodCtrlPulse and DSS under Work. Open a card for details.']
  ]
  return answers.find(([re])=>re.test(q))?.[1]||'I’m H-Bot, the local guide. Ask about projects, skills, education, experience, Studio or contact.'
}
