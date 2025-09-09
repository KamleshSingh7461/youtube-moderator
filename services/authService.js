const { google } = require('googleapis');
const Token = require('../models/Token');

class AuthService {
  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    
    this.youtube = google.youtube({
      version: 'v3',
      auth: this.oauth2Client
    });
  }

  // Generate OAuth2 URL
  getAuthUrl() {
    const scopes = [
      'https://www.googleapis.com/auth/youtube.force-ssl',
      'https://www.googleapis.com/auth/youtube.readonly'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  // Exchange code for tokens
  async getTokensFromCode(code) {
    try {
      const { tokens } = await this.oauth2Client.getToken(code);
      await this.saveTokens(tokens);
      this.oauth2Client.setCredentials(tokens);
      return tokens;
    } catch (error) {
      console.error('Error getting tokens:', error);
      throw error;
    }
  }

  // Save tokens to database
  async saveTokens(tokens) {
    try {
      // Remove existing tokens
      await Token.deleteMany({});
      
      // Save new tokens
      const tokenDoc = new Token({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expiry_date: tokens.expiry_date,
        scope: tokens.scope
      });
      
      await tokenDoc.save();
      console.log('✅ Tokens saved to database');
    } catch (error) {
      console.error('Error saving tokens:', error);
      throw error;
    }
  }

  // Load tokens from database
  async loadTokens() {
    try {
      const tokenDoc = await Token.findOne().sort({ createdAt: -1 });
      if (!tokenDoc) {
        throw new Error('No tokens found');
      }

      const tokens = {
        access_token: tokenDoc.access_token,
        refresh_token: tokenDoc.refresh_token,
        expiry_date: tokenDoc.expiry_date,
        scope: tokenDoc.scope
      };

      this.oauth2Client.setCredentials(tokens);
      return tokens;
    } catch (error) {
      console.error('Error loading tokens:', error);
      throw error;
    }
  }

  // Refresh tokens if expired
  async refreshTokensIfNeeded() {
    try {
      const tokens = await this.loadTokens();
      
      if (tokens.expiry_date && Date.now() >= tokens.expiry_date) {
        console.log('🔄 Refreshing expired tokens...');
        const { credentials } = await this.oauth2Client.refreshAccessToken();
        await this.saveTokens(credentials);
        this.oauth2Client.setCredentials(credentials);
        return credentials;
      }
      
      return tokens;
    } catch (error) {
      console.error('Error refreshing tokens:', error);
      throw error;
    }
  }

  // Get authenticated YouTube service
  async getYouTubeService() {
    await this.refreshTokensIfNeeded();
    return this.youtube;
  }

  // Check if user is authenticated
  async isAuthenticated() {
    try {
      await this.loadTokens();
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get user info
  async getUserInfo() {
    try {
      const youtube = await this.getYouTubeService();
      const response = await youtube.channels.list({
        part: 'snippet',
        mySubscriptions: false
      });
      
      if (response.data.items && response.data.items.length > 0) {
        return response.data.items[0].snippet;
      }
      
      throw new Error('No user info found');
    } catch (error) {
      console.error('Error getting user info:', error);
      throw error;
    }
  }
}

module.exports = new AuthService();
