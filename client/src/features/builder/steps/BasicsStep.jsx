
import { useState } from 'react';
import { usePortfolio } from '../../../store/usePortfolio';
import TextInput from '../../../components/form/TextInput';
import ImageUpload from '../../../components/form/ImageUpload';

import {
  validateRequired,
  validateEmail,
  validateUrl,
} from '../../../utils/validation';

export default function BasicsStep() {
  const {
    portfolio,
    updateSection,
    addItem,
    updateItem,
    removeItem,
  } = usePortfolio();

  const profile = portfolio?.profile || {};
  const location = profile.location || {};
  const links = portfolio?.links || [];

  const [errors, setErrors] = useState({});

  // Update profile fields
  const updateProfile = (field, value) => {
    updateSection('profile', {
      [field]: value,
    });
  };

  // Update location fields
  const updateLocation = (field, value) => {
    updateSection('profile', {
      location: {
        ...location,
        [field]: value,
      },
    });
  };

  // Validate fields
  const validateField = (field, value) => {
    let error = '';

    if (field === 'fullName' || field === 'headline') {
      error = validateRequired(value);
    } else if (field === 'email') {
      error = validateRequired(value) || validateEmail(value);
    } else if (field === 'website') {
      error = validateUrl(value);
    }

    setErrors((previous) => ({
      ...previous,
      [field]: error,
    }));
  };

  // Validate social links
  const validateSocialLink = (id, value) => {
    setErrors((previous) => ({
      ...previous,
      [`link-${id}`]: validateUrl(value),
    }));
  };

  const socialPlatforms = ['github', 'linkedin', 'website'];

  return (
    <section className="builder-step">
      <h2>Basic Information</h2>
      <p>Start by adding your personal information.</p>

      <div className="form-section">
        <h3>Personal Information</h3>

        {/* Profile Photo - F1-07 */}
        <ImageUpload
          label="Profile Photo"
          value={profile.photoUrl || ''}
          maxWidth={600}
          onChange={(value) =>
            updateProfile('photoUrl', value)
          }
        />

        <TextInput
          name="fullName"
          label="Full Name"
          value={profile.fullName || ''}
          placeholder="Enter your full name"
          onChange={(value) =>
            updateProfile('fullName', value)
          }
          onBlur={(event) =>
            validateField('fullName', event.target.value)
          }
          error={errors.fullName}
          required
        />

        <TextInput
          name="headline"
          label="Headline"
          value={profile.headline || ''}
          placeholder="e.g. Junior Frontend Developer"
          onChange={(value) =>
            updateProfile('headline', value)
          }
          onBlur={(event) =>
            validateField('headline', event.target.value)
          }
          error={errors.headline}
          required
        />

        <TextInput
          name="email"
          label="Email"
          type="email"
          value={profile.email || ''}
          placeholder="example@email.com"
          onChange={(value) =>
            updateProfile('email', value)
          }
          onBlur={(event) =>
            validateField('email', event.target.value)
          }
          error={errors.email}
          required
        />

        <TextInput
          name="phone"
          label="Phone"
          value={profile.phone || ''}
          placeholder="Enter your phone number"
          onChange={(value) =>
            updateProfile('phone', value)
          }
        />
      </div>

      <div className="form-section">
        <h3>Location</h3>

        <TextInput
          name="city"
          label="City"
          value={location.city || ''}
          placeholder="Enter your city"
          onChange={(value) =>
            updateLocation('city', value)
          }
        />

        <TextInput
          name="country"
          label="Country"
          value={location.country || ''}
          placeholder="Enter your country"
          onChange={(value) =>
            updateLocation('country', value)
          }
        />
      </div>

      <div className="form-section">
        <h3>Website</h3>

        <TextInput
          name="website"
          label="Personal Website"
          value={profile.website || ''}
          placeholder="https://example.com"
          onChange={(value) =>
            updateProfile('website', value)
          }
          onBlur={(event) =>
            validateField('website', event.target.value)
          }
          error={errors.website}
        />
      </div>

      <div className="form-section">
        <h3>Social Links</h3>

        {socialPlatforms.map((platform) => {
          const link = links.find(
            (item) => item.platform === platform
          );

          return (
            <div className="social-link-field" key={platform}>
              <TextInput
                name={`social-${platform}`}
                label={
                  platform.charAt(0).toUpperCase() +
                  platform.slice(1)
                }
                value={link?.url || ''}
                placeholder={`https://${platform}.com/username`}
                onChange={(value) => {
                  if (!value.trim()) {
                    if (link) {
                      removeItem('links', link.id);
                    }
                    return;
                  }

                  if (link) {
                    updateItem('links', link.id, {
                      url: value,
                    });
                  } else {
                    addItem('links', {
                      platform,
                      url: value,
                    });
                  }
                }}
                onBlur={(event) =>
                  validateSocialLink(
                    platform,
                    event.target.value
                  )
                }
                error={errors[`link-${platform}`]}
              />
            </div>
          );
        })}
      </div>

      <div className="form-section">
        <h3>Availability</h3>

        <TextInput
          name="availability"
          label="Availability"
          value={profile.availability || ''}
          placeholder="e.g. Available for work"
          onChange={(value) =>
            updateProfile('availability', value)
          }
        />
      </div>
    </section>
  );
}
