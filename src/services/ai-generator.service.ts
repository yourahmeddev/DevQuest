/**
 * AI Task Generator Service
 *
 * This is a heuristic-based task generator that provides intelligent task suggestions
 * without requiring any external AI services or LLMs.
 *
 * For users who want to use a local LLM later, you can:
 * 1. Install Ollama (https://ollama.ai) - free, runs locally
 * 2. Pull a model: `ollama pull llama2` or `ollama pull mistral`
 * 3. Replace the generateWithHeuristics method with API calls to http://localhost:11434
 */

type TaskSuggestion = {
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  estimatedXP: number;
};

type ProjectContext = {
  projectName: string;
  projectDescription?: string;
  existingTasks?: string[];
  teamSize?: number;
};

// Task templates organized by category
const TASK_TEMPLATES = {
  setup: [
    { title: 'Set up development environment', priority: 'HIGH' as const },
    { title: 'Configure version control (Git)', priority: 'HIGH' as const },
    { title: 'Create project documentation', priority: 'MEDIUM' as const },
    { title: 'Set up CI/CD pipeline', priority: 'MEDIUM' as const },
    { title: 'Configure linting and formatting', priority: 'LOW' as const },
  ],
  frontend: [
    { title: 'Design UI/UX mockups', priority: 'HIGH' as const },
    { title: 'Implement responsive layout', priority: 'HIGH' as const },
    { title: 'Create reusable components', priority: 'MEDIUM' as const },
    { title: 'Add form validation', priority: 'MEDIUM' as const },
    { title: 'Implement dark mode', priority: 'LOW' as const },
    { title: 'Add loading states and skeletons', priority: 'MEDIUM' as const },
    { title: 'Optimize images and assets', priority: 'LOW' as const },
  ],
  backend: [
    { title: 'Design database schema', priority: 'HIGH' as const },
    { title: 'Implement authentication', priority: 'URGENT' as const },
    { title: 'Create API endpoints', priority: 'HIGH' as const },
    { title: 'Add input validation', priority: 'HIGH' as const },
    { title: 'Implement error handling', priority: 'MEDIUM' as const },
    { title: 'Set up database migrations', priority: 'MEDIUM' as const },
    { title: 'Add rate limiting', priority: 'LOW' as const },
  ],
  testing: [
    { title: 'Write unit tests', priority: 'HIGH' as const },
    { title: 'Set up integration tests', priority: 'MEDIUM' as const },
    { title: 'Add end-to-end tests', priority: 'MEDIUM' as const },
    { title: 'Configure test coverage reporting', priority: 'LOW' as const },
  ],
  deployment: [
    { title: 'Configure production environment', priority: 'HIGH' as const },
    { title: 'Set up monitoring and logging', priority: 'MEDIUM' as const },
    { title: 'Create deployment scripts', priority: 'MEDIUM' as const },
    { title: 'Configure backups', priority: 'MEDIUM' as const },
    { title: 'Document deployment process', priority: 'LOW' as const },
  ],
  security: [
    { title: 'Implement HTTPS/SSL', priority: 'URGENT' as const },
    { title: 'Add CSRF protection', priority: 'HIGH' as const },
    { title: 'Sanitize user inputs', priority: 'HIGH' as const },
    { title: 'Set up security headers', priority: 'MEDIUM' as const },
    { title: 'Conduct security audit', priority: 'MEDIUM' as const },
  ],
};

// Keywords to detect project type
const PROJECT_TYPE_KEYWORDS = {
  web: ['web', 'website', 'frontend', 'react', 'vue', 'angular', 'next', 'html'],
  mobile: ['mobile', 'app', 'ios', 'android', 'react native', 'flutter'],
  api: ['api', 'backend', 'server', 'rest', 'graphql', 'microservice'],
  ecommerce: ['shop', 'store', 'ecommerce', 'cart', 'payment', 'product'],
  saas: ['saas', 'subscription', 'platform', 'dashboard', 'analytics'],
};

export class AIGeneratorService {
  /**
   * Generate task suggestions for a project
   */
  static async generateTasks(
    context: ProjectContext,
    count: number = 5
  ): Promise<TaskSuggestion[]> {
    // Use heuristic-based generation
    return this.generateWithHeuristics(context, count);

    // To use local LLM (Ollama), uncomment below:
    // return this.generateWithOllama(context, count);
  }

  /**
   * Heuristic-based task generation
   */
  private static generateWithHeuristics(
    context: ProjectContext,
    count: number
  ): TaskSuggestion[] {
    const { projectName, projectDescription, existingTasks = [] } = context;
    const searchText = `${projectName} ${projectDescription || ''}`.toLowerCase();

    // Detect project type
    const projectTypes = this.detectProjectType(searchText);

    // Collect relevant templates
    let relevantTemplates: Array<{ title: string; priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' }> = [];

    // Always include setup tasks if project is new
    if (existingTasks.length < 5) {
      relevantTemplates.push(...TASK_TEMPLATES.setup);
    }

    // Add type-specific tasks
    if (projectTypes.includes('web') || projectTypes.includes('mobile')) {
      relevantTemplates.push(...TASK_TEMPLATES.frontend);
    }

    if (projectTypes.includes('api') || projectTypes.includes('saas')) {
      relevantTemplates.push(...TASK_TEMPLATES.backend);
    }

    if (projectTypes.includes('ecommerce')) {
      relevantTemplates.push(...TASK_TEMPLATES.security);
    }

    // Always include some testing and security
    relevantTemplates.push(...TASK_TEMPLATES.testing.slice(0, 2));
    relevantTemplates.push(...TASK_TEMPLATES.security.slice(0, 2));

    // If no specific type detected, use a mix
    if (relevantTemplates.length === 0) {
      relevantTemplates = [
        ...TASK_TEMPLATES.setup,
        ...TASK_TEMPLATES.frontend.slice(0, 3),
        ...TASK_TEMPLATES.backend.slice(0, 3),
      ];
    }

    // Filter out existing tasks
    const existingLower = existingTasks.map((t) => t.toLowerCase());
    const availableTemplates = relevantTemplates.filter(
      (t) => !existingLower.some((e) => e.includes(t.title.toLowerCase()))
    );

    // Shuffle and select
    const shuffled = availableTemplates.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);

    // Convert to TaskSuggestion format
    return selected.map((template) => ({
      title: template.title,
      description: this.generateDescription(template.title, projectName),
      priority: template.priority,
      estimatedXP: this.calculateEstimatedXP(template.priority),
    }));
  }

  /**
   * Detect project type from text
   */
  private static detectProjectType(text: string): string[] {
    const types: string[] = [];

    for (const [type, keywords] of Object.entries(PROJECT_TYPE_KEYWORDS)) {
      if (keywords.some((keyword) => text.includes(keyword))) {
        types.push(type);
      }
    }

    return types;
  }

  /**
   * Generate a description for a task
   */
  private static generateDescription(title: string, projectName: string): string {
    const descriptions: Record<string, string> = {
      'Set up development environment': `Configure local development environment for ${projectName} with all necessary tools and dependencies.`,
      'Configure version control (Git)': `Initialize Git repository, set up .gitignore, and establish branching strategy for ${projectName}.`,
      'Create project documentation': `Write comprehensive README and API documentation for ${projectName}.`,
      'Design UI/UX mockups': `Create wireframes and high-fidelity mockups for ${projectName}'s user interface.`,
      'Implement responsive layout': `Ensure ${projectName} works seamlessly across desktop, tablet, and mobile devices.`,
      'Implement authentication': `Set up secure user authentication and authorization for ${projectName}.`,
      'Create API endpoints': `Design and implement RESTful API endpoints for ${projectName}.`,
      'Write unit tests': `Create comprehensive unit tests to ensure code quality in ${projectName}.`,
    };

    return descriptions[title] || `Complete this task for the ${projectName} project.`;
  }

  /**
   * Calculate estimated XP based on priority
   */
  private static calculateEstimatedXP(priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'): number {
    const xpMap = {
      LOW: 8,
      MEDIUM: 10,
      HIGH: 15,
      URGENT: 25,
    };
    return xpMap[priority];
  }

  /**
   * Optional: Generate tasks using local Ollama LLM
   * Uncomment and use this for AI-powered generation
   */
  /*
  private static async generateWithOllama(
    context: ProjectContext,
    count: number
  ): Promise<TaskSuggestion[]> {
    try {
      const prompt = `Generate ${count} specific, actionable tasks for a project called "${context.projectName}".
Project description: ${context.projectDescription || 'No description provided'}
${context.existingTasks?.length ? `Existing tasks: ${context.existingTasks.join(', ')}` : ''}

Return as JSON array with format:
[{"title": "...", "description": "...", "priority": "LOW|MEDIUM|HIGH|URGENT"}]`;

      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama2', // or 'mistral'
          prompt,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error('Ollama not available');
      }

      const data = await response.json();
      const tasks = JSON.parse(data.response);

      return tasks.map((t: any) => ({
        ...t,
        estimatedXP: this.calculateEstimatedXP(t.priority),
      }));
    } catch {
      // Fallback to heuristics
      return this.generateWithHeuristics(context, count);
    }
  }
  */
}
