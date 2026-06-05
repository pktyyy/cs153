import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import { createLinkToken, exchangePublicToken } from '../services/api';
import { setLinkedBankName } from '../services/storage';

function buildLinkHtml(linkToken: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"></head>
<body style="margin:0;padding:0;background:#fff;">
<script src="https://cdn.plaid.com/link/v2/stable/link-initialize.js"></script>
<script>
  var handler = Plaid.create({
    token: '${linkToken}',
    onSuccess: function(public_token, metadata) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'SUCCESS',
        publicToken: public_token,
        institutionName: metadata.institution && metadata.institution.name || null,
      }));
    },
    onExit: function(err, metadata) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'EXIT' }));
    }
  });
  handler.open();
</script>
</body>
</html>`;
}

export default function LinkBankScreen() {
  const insets = useSafeAreaInsets();
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [institutionName, setInstitutionName] = useState<string | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setError(prev => prev ?? 'Backend unreachable. Check that the server is running and API_BASE_URL in constants/api.ts matches your machine IP.');
    }, 15000);

    createLinkToken()
      .then(token => { clearTimeout(timeout); setLinkToken(token); })
      .catch(e => { clearTimeout(timeout); setError(e.message); });

    return () => clearTimeout(timeout);
  }, []);

  async function handleMessage(event: any) {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'SUCCESS') {
        await exchangePublicToken(msg.publicToken);
        if (msg.institutionName) {
          await setLinkedBankName(msg.institutionName);
          setInstitutionName(msg.institutionName);
        }
        setDone(true);
      } else if (msg.type === 'EXIT') {
        router.back();
      }
    } catch {}
  }

  if (done) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.successEmoji}>🎉</Text>
        <Text style={styles.successTitle}>Bank connected!</Text>
        {institutionName ? (
          <Text style={styles.successBank}>{institutionName}</Text>
        ) : null}
        <Text style={styles.successSub}>
          Your DoorDash transactions will now sync automatically.
        </Text>
        <TouchableOpacity style={styles.doneBtn} onPress={() => router.back()}>
          <Text style={styles.doneBtnText}>Done</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Could not connect: {error}</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!linkToken) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Connecting to your bank…</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, paddingTop: insets.top }}>
      <WebView
        source={{ html: buildLinkHtml(linkToken), baseUrl: 'https://cdn.plaid.com' }}
        originWhitelist={['*']}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        onError={() => setError('Failed to load Plaid Link. Check your internet connection.')}
        onHttpError={() => setError('Failed to load Plaid Link. Check your internet connection.')}
        renderLoading={() => (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center:         { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', padding: 24 },
  successEmoji:   { fontSize: 56, marginBottom: 12 },
  successTitle:   { fontSize: 26, fontWeight: '800', color: COLORS.primary, marginBottom: 4 },
  successBank:    { fontSize: 15, color: COLORS.textSecondary, fontWeight: '600', marginBottom: 16 },
  successSub:     { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  doneBtn:        { backgroundColor: COLORS.primary, borderRadius: 30, paddingHorizontal: 48, paddingVertical: 16, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 14, elevation: 6 },
  doneBtnText:    { color: '#fff', fontWeight: '700', fontSize: 16 },
  errorText:      { fontSize: 15, color: COLORS.red, textAlign: 'center', marginBottom: 16 },
  backLink:       { color: COLORS.primary, fontWeight: '600', fontSize: 15 },
  loadingText:    { marginTop: 16, color: COLORS.textSecondary, fontSize: 15 },
});
