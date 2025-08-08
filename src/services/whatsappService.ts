// WhatsApp notification service
// Note: This is a mock implementation. In production, you would integrate with:
// - WhatsApp Business API
// - Twilio WhatsApp API
// - Or similar service

export interface WhatsAppNotification {
  to: string; // Phone number
  message: string;
  type: 'claim_submitted' | 'claim_approved' | 'claim_rejected' | 'claim_paid';
}

class WhatsAppService {
  private apiUrl = process.env.VITE_WHATSAPP_API_URL || 'https://api.whatsapp.com/send';
  private apiKey = process.env.VITE_WHATSAPP_API_KEY || '';

  async sendNotification(notification: WhatsAppNotification): Promise<boolean> {
    try {
      // Mock implementation - in production, replace with actual API call
      console.log('WhatsApp notification sent:', notification);
      
      // Simulate API call
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(notification),
      });

      if (response.ok) {
        console.log('WhatsApp notification sent successfully');
        return true;
      } else {
        console.error('Failed to send WhatsApp notification');
        return false;
      }
    } catch (error) {
      console.error('Error sending WhatsApp notification:', error);
      // For demo purposes, show browser notification instead
      this.showBrowserNotification(notification);
      return false;
    }
  }

  private showBrowserNotification(notification: WhatsAppNotification) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('ClaimFlow Notification', {
        body: notification.message,
        icon: '/favicon.ico',
      });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification('ClaimFlow Notification', {
            body: notification.message,
            icon: '/favicon.ico',
          });
        }
      });
    } else {
      // Fallback to alert for demo
      alert(`WhatsApp Notification: ${notification.message}`);
    }
  }

  // Get notification message templates
  getNotificationMessage(type: string, claimTitle: string, userName: string, amount: number): string {
    const formatCurrency = (amount: number) => 
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

    switch (type) {
      case 'claim_submitted':
        return `🔔 New claim submitted by ${userName}\n📋 Title: ${claimTitle}\n💰 Amount: ${formatCurrency(amount)}\n\nPlease review in ClaimFlow system.`;
      
      case 'claim_it_approved':
        return `✅ Your claim "${claimTitle}" has been approved by IT Manager\n💰 Amount: ${formatCurrency(amount)}\n\nNext: Awaiting CEO approval.`;
      
      case 'claim_ceo_approved':
        return `✅ Claim "${claimTitle}" approved by CEO\n💰 Amount: ${formatCurrency(amount)}\n\nNext: Processing payment.`;
      
      case 'claim_rejected':
        return `❌ Your claim "${claimTitle}" has been rejected\n💰 Amount: ${formatCurrency(amount)}\n\nPlease check ClaimFlow for details.`;
      
      case 'claim_paid':
        return `💳 Payment processed for claim "${claimTitle}"\n💰 Amount: ${formatCurrency(amount)}\n\nThank you!`;
      
      default:
        return `📱 ClaimFlow notification: ${claimTitle}`;
    }
  }
}

export const whatsappService = new WhatsAppService();