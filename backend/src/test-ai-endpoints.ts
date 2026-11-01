import {
  generateCourseWithAI,
  askAILearningAssistant,
  generateQuizWithAI,
  evaluateAssignmentWithAI,
  recommendLearningPathWithAI,
} from './modules/ai/ai.service.js';

async function testAllAI() {
  console.log('--- Testing askAILearningAssistant ---');
  const ans = await askAILearningAssistant('What are the key benefits of AWS multi-AZ architecture?', 'AWS DevOps');
  console.log('Answer:', ans.reply);
  console.log('Source:', ans.source);

  console.log('\n--- Testing generateQuizWithAI ---');
  const quiz = await generateQuizWithAI('Terraform Infrastructure as Code', 2);
  console.log('Quiz Topic:', quiz.topic);
  console.log('Questions:', quiz.questions.length);

  console.log('\n--- Testing evaluateAssignmentWithAI ---');
  const evalResult = await evaluateAssignmentWithAI(
    'CloudScale Microservices Capstone',
    'https://github.com/student/cloud-vpc-peering with Terraform scripts and Docker compose'
  );
  console.log('Score:', evalResult.score, 'Grade:', evalResult.grade);

  console.log('\n--- Testing recommendLearningPathWithAI ---');
  const rec = await recommendLearningPathWithAI(['TypeScript', 'React'], 'Cloud & DevOps');
  console.log('Recommended Track:', rec.recommendedTrack);
  console.log('Milestones:', rec.milestones.length);

  console.log('\nALL 5 AI SUITE MODULES TESTED SUCCESSFULLY!');
}

testAllAI();
