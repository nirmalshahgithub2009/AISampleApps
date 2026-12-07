import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { theme } from '../../theme';
import type { FundTransferRequest } from '../../services/transferTypes';
import { useFundTransfer } from './useFundTransfer';

export default function FundTransferScreen() {
  const [sourceAccountId, setSourceAccountId] = useState('');
  const [beneficiaryAccountNumber, setBeneficiaryAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [mpin, setMpin] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const deviceFingerprint = useRef(
    `rn-device-${Math.random().toString(36).slice(2)}`,
  ).current;
  const { isLoading, response, error, submit } =
    useFundTransfer(deviceFingerprint);

  const onSubmit = async () => {
    setValidationError(null);

    if (!sourceAccountId.trim()) {
      setValidationError('Enter the source account ID.');
      return;
    }
    if (!/^\d{9,18}$/.test(beneficiaryAccountNumber)) {
      setValidationError('Enter a valid beneficiary account number.');
      return;
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) {
      setValidationError('Enter a valid 11-character IFSC code.');
      return;
    }
    const numericAmount = Number(amount);
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < 1 ||
      numericAmount > 500000
    ) {
      setValidationError('Enter an amount between INR 1 and INR 5,00,000.');
      return;
    }
    if (remarks.length > 50) {
      setValidationError('Remarks cannot exceed 50 characters.');
      return;
    }
    if (!/^\d{6}$/.test(mpin)) {
      setValidationError('Enter a 6-digit MPIN.');
      return;
    }

    const request: FundTransferRequest = {
      sourceAccountId: sourceAccountId.trim(),
      beneficiaryAccountNumber,
      ifscCode,
      amount: numericAmount,
      remarks,
      mpin,
    };

    await submit(request);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>IMPS Fund Transfer</Text>

        <TextInput
          style={styles.input}
          value={sourceAccountId}
          onChangeText={setSourceAccountId}
          placeholder="Source account ID"
          autoComplete="off"
        />
        <TextInput
          style={styles.input}
          value={beneficiaryAccountNumber}
          onChangeText={setBeneficiaryAccountNumber}
          placeholder="Beneficiary account number"
          secureTextEntry
          keyboardType="number-pad"
          autoComplete="off"
        />
        <TextInput
          style={styles.input}
          value={ifscCode}
          onChangeText={value => setIfscCode(value.toUpperCase())}
          placeholder="IFSC code"
          autoCapitalize="characters"
          autoComplete="off"
        />
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="Amount in INR"
          keyboardType="decimal-pad"
          autoComplete="off"
        />
        <TextInput
          style={styles.input}
          value={remarks}
          onChangeText={setRemarks}
          placeholder="Remarks"
          maxLength={50}
          autoComplete="off"
        />
        <TextInput
          style={styles.input}
          value={mpin}
          onChangeText={setMpin}
          placeholder="6-digit MPIN"
          secureTextEntry
          keyboardType="number-pad"
          maxLength={6}
          autoComplete="off"
        />

        {validationError ? (
          <Text style={styles.error}>{validationError}</Text>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        {response ? (
          <View style={styles.result}>
            <Text style={styles.success}>Transfer {response.status}</Text>
            <Text style={styles.resultText}>
              Transaction ID: {response.transactionId}
            </Text>
            <Text style={styles.resultText}>RRN: {response.rrn}</Text>
          </View>
        ) : null}

        <Pressable
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={onSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Transfer</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  container: { padding: theme.spacing.lg, gap: theme.spacing.sm },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    color: theme.colors.text,
  },
  error: { color: theme.colors.danger, marginTop: theme.spacing.xs },
  success: { color: theme.colors.success, fontWeight: '700' },
  result: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  resultText: { color: theme.colors.text },
  button: {
    minHeight: 52,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.sm,
  },
  buttonDisabled: { opacity: 0.65 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});
