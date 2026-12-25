import * as RNFS from '@dr.pogodin/react-native-fs';

/**
 * Persistance des photos (caméra ou galerie).
 *
 * Une photo prise avec la caméra est d'abord écrite dans un dossier TEMPORAIRE, et une image
 * de la galerie est une URI `content://` qui peut disparaître : on la COPIE donc dans le
 * dossier de documents de l'application, qui survit aux redémarrages.
 */
const PHOTO_FOLDER = 'cooknote-photos';
const photoDirectory = (): string => `${RNFS.DocumentDirectoryPath}/${PHOTO_FOLDER}`;

const stripScheme = (uri: string): string => (uri.startsWith('file://') ? uri.slice(7) : uri);

/** Copie l'image dans les documents de l'app et renvoie son URI `file://` définitive. */
export async function persistPhoto(sourceUri: string): Promise<string> {
  const source = stripScheme(sourceUri);
  const directory = photoDirectory();
  if (!(await RNFS.exists(directory))) await RNFS.mkdir(directory);
  const extension = source.split('.').pop()?.split('?')[0] ?? 'jpg';
  const destination = `${directory}/photo-${Date.now()}.${extension}`;
  await RNFS.copyFile(source, destination);
  return `file://${destination}`;
}

/**
 * Reconstruit l'URI d'affichage d'une photo déjà enregistrée.
 * Sur iOS, le chemin absolu du conteneur de l'app peut changer après une mise à jour :
 * on ne se fie donc qu'au NOM du fichier et on le replace dans le dossier de documents actuel.
 */
export function resolvePhotoUri(storedUri: string): string {
  const marker = `/${PHOTO_FOLDER}/`;
  const index = storedUri.lastIndexOf(marker);
  if (!storedUri.startsWith('file://') || index < 0) return storedUri;
  return `file://${photoDirectory()}/${storedUri.slice(index + marker.length)}`;
}

/** Suppression des fichiers (utilisé à la suppression d'un compte ou d'une entrée). */
export async function deletePhotoFiles(storedUris: readonly string[]): Promise<void> {
  await Promise.all(
    storedUris.map(async (uri) => {
      try {
        const path = stripScheme(resolvePhotoUri(uri));
        if (await RNFS.exists(path)) await RNFS.unlink(path);
      } catch {
        // Un fichier déjà absent n'est pas une erreur bloquante.
      }
    }),
  );
}
