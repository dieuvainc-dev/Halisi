import BiometricScreen from './BiometricScreen';
import type { Enrollment } from '../types';

export default function EnrollmentScreen({
  onContinue,
  storageError,
}: {
  onContinue: (value: Enrollment) => void;
  storageError?: string;
}) {
  return <BiometricScreen mode="enrollment" onContinue={(value) => value && onContinue(value)} storageError={storageError} />;
}
