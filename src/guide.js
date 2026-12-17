export function guideReply(q){
  const answers=[
    [/contact|mail|hire|offer|reach|connect/i,'Use the contact section or email harshvardhansingh.ds@gmail.com.'],
    [/skill|tech|code|python|stack/i,'Harsh works with Python, FastAPI, SQL, React, Azure and Salesforce. He uses AI coding tools and tests the results on real devices.'],
    [/education|college|university|study|degree/i,'Harsh studies Computer Science with a Data Science specialisation at Lamrin Tech Skills University, class of 2027.'],
    [/studio|draw|whiteboard|sketch/i,'Open Studio, draw or type a message, then choose Launch into orbit to turn it into a constellation. Your drawing stays in this browser.'],
    [/work|experience|cosmos|intern/i,'Harsh joined Cosmos Pumps as an IT intern in August 2026. He builds internal apps and troubleshoots user issues.'],
    [/project|app|flowvia|vividh|ai/i,'Explore the card scanner, Flowvia, the device dashboard and VIVIDH under Work. Open a card for details.']
  ]
  return answers.find(([re])=>re.test(q))?.[1]||'I’m H-Bot, the local guide. Ask about projects, skills, education, experience, Studio or contact.'
}
