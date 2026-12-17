
const MAX_FILE_SIZE = 300 * 1024;

export function compressImage(file, maxWidth = 1200) {
  return new Promise((resolve, reject) => {
    // 1. التأكد أن الملف صورة
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Could not read the selected image.'));
    };

    reader.onload = () => {
      const image = new Image();

      image.onerror = () => {
        reject(new Error('The selected file is not a valid image.'));
      };

      image.onload = async () => {
        try {
          // 2. إنشاء Canvas
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');

          if (!context) {
            reject(new Error('Image processing is not supported.'));
            return;
          }

          // 3. تصغير الأبعاد مع الحفاظ على النسبة
          let width = image.width;
          let height = image.height;

          if (width > maxWidth) {
            const ratio = maxWidth / width;
            width = maxWidth;
            height = Math.round(height * ratio);
          }

          let quality = 0.9;
          let result = '';

          // 4. تحويل الصورة إلى JPEG وتقليل الجودة
          // ولو الحجم ما زال كبيرًا نقلل الأبعاد أيضًا
          while (true) {
            canvas.width = width;
            canvas.height = height;

            // خلفية بيضاء بدل الشفافية عند التحويل إلى JPEG
            context.fillStyle = '#FFFFFF';
            context.fillRect(0, 0, width, height);

            context.drawImage(image, 0, 0, width, height);

            result = canvas.toDataURL('image/jpeg', quality);

            // حساب الحجم الحقيقي التقريبي بالبايت
            const base64 = result.split(',')[1] || '';
            const padding = (base64.match(/=*$/) || [''])[0].length;
            const sizeInBytes =
              (base64.length * 3) / 4 - padding;

            if (sizeInBytes < MAX_FILE_SIZE) {
              resolve(result);
              return;
            }

            if (quality > 0.5) {
              quality = Math.max(0.5, quality - 0.1);
            } else {
              // الجودة وصلت للحد الأدنى، نصغر الأبعاد
              width = Math.round(width * 0.85);
              height = Math.round(height * 0.85);
              quality = 0.8;
            }

            if (width < 100 || height < 100) {
              reject(
                new Error(
                  'Could not compress this image below 300KB.'
                )
              );
              return;
            }
          }
        } catch {
          reject(new Error('Something went wrong while processing the image.'));
        }
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}
