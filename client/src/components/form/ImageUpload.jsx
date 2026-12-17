
import { useRef, useState } from 'react';
import { compressImage } from '../../utils/image';

function ImageUpload({
  label = 'Upload Image',
  value = '',
  onChange,
  maxWidth = 1200,
}) {
  const fileInputRef = useRef(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  // اختيار صورة من الجهاز
  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError('');
    setLoading(true);

    try {
      const compressedImage = await compressImage(file, maxWidth);

      onChange(compressedImage);
      setImageUrl('');
    } catch (err) {
      setError(err.message || 'Failed to upload image.');
    } finally {
      setLoading(false);

      // السماح باختيار نفس الملف مرة أخرى
      event.target.value = '';
    }
  };

  // استخدام رابط صورة
  const handleUrlSubmit = (event) => {
    event?.preventDefault();
    setError('');

    const trimmedUrl = imageUrl.trim();

    if (!trimmedUrl) {
      setError('Please enter an image URL.');
      return;
    }

    try {
      const parsedUrl = new URL(trimmedUrl);

      if (parsedUrl.protocol !== 'https:') {
        setError('Please enter a valid HTTPS image URL.');
        return;
      }

      onChange(trimmedUrl);
      setImageUrl('');
    } catch {
      setError('Please enter a valid image URL.');
    }
  };

  const handleUrlKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleUrlSubmit(event);
    }
  };

  // التأكد من أن الصورة الموجودة في الرابط قابلة للعرض
  const handleImageError = () => {
    if (value && value.startsWith('https://')) {
      setError('Could not load this image. Check the image URL.');
    }
  };

  // حذف الصورة
  const handleRemove = () => {
    onChange('');
    setError('');
    setImageUrl('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="image-upload">
      <label className="image-upload-label">{label}</label>

      <div className="image-upload-actions">
        <button
          type="button"
          className="image-upload-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
        >
          {loading ? 'Processing Image...' : 'Choose Image'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          onChange={handleFileChange}
        />
      </div>

      <div className="image-url-form">
        <input
          type="url"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          onKeyDown={handleUrlKeyDown}
          placeholder="Paste image URL (HTTPS)"
          disabled={loading}
        />

        <button
          type="button"
          onClick={handleUrlSubmit}
          disabled={loading}
        >
          Use URL
        </button>
      </div>

      {loading && (
        <p className="image-upload-loading">
          Compressing your image...
        </p>
      )}

      {error && (
        <p className="image-upload-error" role="alert">
          {error}
        </p>
      )}

      {value && (
        <div className="image-preview">
          <img
            src={value}
            alt="Uploaded preview"
            onError={handleImageError}
          />

          <button
            type="button"
            className="image-remove-button"
            onClick={handleRemove}
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

export default ImageUpload;
