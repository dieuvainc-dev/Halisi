import { postToHalisi } from './http';

export type Enrollment = {
  identifier: string;
  signature: string;
};

export type Verification = {
  status: string;
  match: boolean | null;
  score: number | null;
  message?: string;
};

export function enrollBiometric(image: string) {
  return postToHalisi<Enrollment>('/biometric-enrollment', { image });
}

export function verifyBiometric(
  image: string,
  identifier: string,
  signature: string,
) {
  // Halisi compare la nouvelle image à l'inscription grâce à ces deux références signées.
  return postToHalisi<Verification>('/biometric-verification', {
    image,
    identifier,
    signature,
  });
}
