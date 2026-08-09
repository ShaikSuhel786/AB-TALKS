import { Account } from '@prisma/client';

export class LinkedinProviderError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'LinkedinProviderError';
  }
}

export interface LinkedinPublicationResult {
  id: string; // The URN of the created post
}

export class LinkedinProvider {
  constructor(private accessToken: string, private providerAccountId: string) {}

  static async fromAccount(account: Account | null) {
    if (!account || !account.access_token || !account.providerAccountId) {
      throw new LinkedinProviderError('LinkedIn account not connected or missing credentials', 401);
    }
    return new LinkedinProvider(account.access_token, account.providerAccountId);
  }

  private async fetch(endpoint: string, options: RequestInit = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `https://api.linkedin.com${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'X-Restli-Protocol-Version': '2.0.0',
        ...options.headers,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new LinkedinProviderError('LinkedIn access token expired or revoked. Please reconnect.', 401);
      }
      
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        errorData = { message: response.statusText };
      }
      
      throw new LinkedinProviderError(
        errorData.message || 'LinkedIn API request failed',
        response.status
      );
    }

    return response;
  }

  async createPost(content: string, idempotencyKey?: string): Promise<LinkedinPublicationResult> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // Optional: If LinkedIn supports a specific idempotency header for this endpoint in the future, 
    // it would go here. For now we rely on our internal DB state machine to avoid duplicate calls.

    // Using ugcPosts endpoint (requires w_member_social scope)
    const response = await this.fetch('/v2/ugcPosts', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        author: `urn:li:person:${this.providerAccountId}`,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: { text: content },
            shareMediaCategory: "NONE"
          }
        },
        visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" }
      })
    });

    const data = await response.json();
    return { id: data.id };
  }
}
