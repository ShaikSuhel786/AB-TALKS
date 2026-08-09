import { Account } from '@prisma/client';

export class GithubProviderError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'GithubProviderError';
  }
}

export interface GithubRepository {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
  };
  html_url: string;
  description: string | null;
  private: boolean;
  default_branch: string;
}

export interface GithubCommit {
  sha: string;
  html_url: string;
  commit: {
    author: {
      date: string;
    };
    message: string;
  };
}

export class GithubProvider {
  constructor(private accessToken: string) {}

  static async fromAccount(account: Account | null) {
    if (!account || !account.access_token) {
      throw new GithubProviderError('GitHub account not connected or missing access token', 401);
    }
    return new GithubProvider(account.access_token);
  }

  private async fetch(endpoint: string, options: RequestInit = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `https://api.github.com${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        Accept: 'application/vnd.github.v3+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const isRateLimit = response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0';
      if (isRateLimit) {
        throw new GithubProviderError('GitHub API rate limit exceeded. Please try again later.', 429);
      }
      
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        errorData = { message: response.statusText };
      }
      
      throw new GithubProviderError(
        errorData.message || 'GitHub API request failed',
        response.status
      );
    }

    return response;
  }

  async listRepositories(): Promise<GithubRepository[]> {
    const response = await this.fetch('/user/repos?sort=updated&per_page=100');
    return response.json();
  }

  async getCommit(owner: string, repo: string, sha: string): Promise<GithubCommit> {
    const response = await this.fetch(`/repos/${owner}/${repo}/commits/${sha}`);
    return response.json();
  }

  async getContributions(fromDate: Date): Promise<any> {
    const query = `
      query {
        viewer {
          contributionsCollection(from: "${fromDate.toISOString()}") {
            contributionCalendar {
              weeks {
                contributionDays {
                  contributionCount
                  date
                }
              }
            }
          }
        }
      }
    `;
    
    const response = await this.fetch('/graphql', {
      method: 'POST',
      body: JSON.stringify({ query })
    });
    
    const data = await response.json();
    if (data.errors) {
      throw new GithubProviderError(data.errors[0]?.message || 'GraphQL Error', 400);
    }
    
    return data.data?.viewer?.contributionsCollection?.contributionCalendar;
  }
}
