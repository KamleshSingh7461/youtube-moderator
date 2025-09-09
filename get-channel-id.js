const { google } = require('googleapis');

const youtube = google.youtube({
  version: 'v3',
  auth: 'AIzaSyDOQD7ca1e3ylDWlOeT45pVmtht4qvXL1w'
});

async function getChannelIdFromVideo() {
  try {
    // Get video details to find channel ID
    const response = await youtube.videos.list({
      part: 'snippet',
      id: 'HtBg8BJU5wU'
    });

    if (response.data.items && response.data.items.length > 0) {
      const channelId = response.data.items[0].snippet.channelId;
      const channelTitle = response.data.items[0].snippet.channelTitle;
      
      console.log('🎥 Channel Found!');
      console.log('Channel ID:', channelId);
      console.log('Channel Title:', channelTitle);
      
      // Check if it's live
      const liveResponse = await youtube.videos.list({
        part: 'liveStreamingDetails',
        id: 'HtBg8BJU5wU'
      });
      
      if (liveResponse.data.items && liveResponse.data.items.length > 0) {
        const liveDetails = liveResponse.data.items[0].liveStreamingDetails;
        if (liveDetails.activeLiveChatId) {
          console.log('✅ Live Chat ID:', liveDetails.activeLiveChatId);
          console.log('🔴 Stream is LIVE!');
        } else {
          console.log('❌ No active live chat found');
        }
      }
      
      return channelId;
    } else {
      console.log('❌ Video not found or not accessible');
    }
  } catch (error) {
    console.error('Error:', error.message);
    if (error.message.includes('API has not been used')) {
      console.log('\n🔧 SOLUTION:');
      console.log('1. Go to: https://console.developers.google.com/apis/api/youtube.googleapis.com/overview?project=331789315566');
      console.log('2. Click "Enable API"');
      console.log('3. Wait a few minutes');
      console.log('4. Try again');
    }
  }
}

getChannelIdFromVideo();
