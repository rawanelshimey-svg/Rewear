
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const MAX_COMPRESSED_SIZE = 60 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp"
];


// ==========================================
// CREATE PHOTO ERROR
// ==========================================

function photoError(code) {

  const error = new Error(code);

  error.code = code;

  return error;

}


// ==========================================
// COMPRESS PROFILE PHOTOGRAPH
// ==========================================

export async function compressProfilePhoto(file) {

  if (!file || !ALLOWED_TYPES.includes(file.type)) {

    throw photoError("invalidType");

  }

  if (file.size > MAX_FILE_SIZE) {

    throw photoError("fileTooLarge");

  }

  const objectURL = URL.createObjectURL(file);

  try {

    const image = await new Promise(
      (resolve, reject) => {

        const picture = new Image();

        picture.onload = () => resolve(picture);

        picture.onerror = () =>
          reject(photoError("invalidPhoto"));

        picture.src = objectURL;

      }
    );

    if (
      !image.naturalWidth ||
      !image.naturalHeight
    ) {

      throw photoError("invalidPhoto");

    }


    // Limit excessive image dimensions.

    if (
      image.naturalWidth *
      image.naturalHeight >
      40000000
    ) {

      throw photoError("imageDimensions");

    }


    // Crop the photograph into a square.

    const originalSize = Math.min(
      image.naturalWidth,
      image.naturalHeight
    );

    const startX =
      (image.naturalWidth - originalSize) / 2;

    const startY =
      (image.naturalHeight - originalSize) / 2;


    const canvas =
      document.createElement("canvas");

    const context =
      canvas.getContext("2d");

    if (!context) {

      throw photoError("compressionFailed");

    }


    // Gradually reduce size and quality.

    const dimensions = [
      512,
      448,
      384,
      320,
      256,
      192
    ];

    const qualities = [
      0.88,
      0.8,
      0.7,
      0.6,
      0.5
    ];


    for (const dimension of dimensions) {

      const size = Math.min(
        dimension,
        originalSize
      );

      canvas.width = size;

      canvas.height = size;


      // White background for transparent images.

      context.fillStyle = "#FFFFFF";

      context.fillRect(
        0,
        0,
        size,
        size
      );

      context.drawImage(
        image,
        startX,
        startY,
        originalSize,
        originalSize,
        0,
        0,
        size,
        size
      );


      for (const quality of qualities) {

        const result = canvas.toDataURL(
          "image/jpeg",
          quality
        );

        if (!result.startsWith(
          "data:image/jpeg;base64,"
        )) {

          continue;

        }

        const base64 = result.split(",")[1];

        const padding =
          base64.endsWith("==")
            ? 2
            : base64.endsWith("=")
              ? 1
              : 0;

        const bytes =
          Math.floor(base64.length * 3 / 4) -
          padding;

        if (bytes <= MAX_COMPRESSED_SIZE) {

          return result;

        }

      }

    }

    throw photoError("compressionFailed");

  } finally {

    URL.revokeObjectURL(objectURL);

  }

}
