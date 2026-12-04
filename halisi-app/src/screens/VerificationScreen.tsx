import BiometricScreen from './BiometricScreen';
import type { Enrollment } from '../types';

export default function VerificationScreen({
  enrollment,
  onContinue,
}: {
  enrollment: Enrollment | null;
  onContinue: () => void;
}) {
  return <BiometricScreen mode="verification" enrollment={enrollment} onContinue={onContinue} />;
}
