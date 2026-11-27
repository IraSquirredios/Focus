import { ChangeEvent, forwardRef, useState } from 'react';
import cn from 'classnames';
import { postFile } from '@/requests';
import Loader from '@/components/Loader/Loader';
import styles from './styles/Inputs.module.css';

type TypeUploadFile = {
  url: string;
  name: string;
  type: string;
};

type Props = {
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string;
  setValue?: (value: string) => void;
  error?: string;
  disabled?: boolean;
  accept?: string;
  accessLevel?: string;
  className?: string;
  showPreview?: boolean;
  multiple?: boolean;
  onFileUploaded?: (file: TypeUploadFile) => void;
};

const FileUpload = forwardRef<HTMLLabelElement, Props>(
  (
    {
      label,
      placeholder = 'Загрузите файл',
      required,
      value = '',
      setValue,
      error,
      disabled = false,
      accept,
      accessLevel = 'public',
      className,
      showPreview = true,
      multiple = false,
      onFileUploaded
    },
    ref
  ) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [fileName, setFileName] = useState<string>('');

    const handleFileChange = async ({ target }: ChangeEvent<HTMLInputElement>) => {
      const files = target.files;

      if (!files?.length) return;

      const file = files[0];

      try {
        setLoading(true);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('access_level', accessLevel);

        const result = await postFile(formData);
        const fileUrl: string = result?.[0]?.download_link;

        if (!fileUrl) {
          console.error('API не вернул ссылку на загруженный файл');
          return;
        }

        setValue?.(fileUrl);
        setFileName(file.name);

        onFileUploaded?.({
          url: fileUrl,
          name: file.name,
          type: file.type
        });
      } catch (error) {
        console.error('Ошибка при загрузке файла: ', error);
      } finally {
        setLoading(false);

        // позволяет повторно выбрать тот же файл
        target.value = '';
      }
    };

    const isImage = value && (fileName ? fileName.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i) : accept?.includes('image'));

    return (
      <div className={cn(styles.photo_upload, className)}>
        {label && (
          <div className={styles.input_label}>
            {label}

            {required && <span className={styles.required}>&#65121;</span>}
          </div>
        )}

        <div className={styles.photo_upload_wrapper}>
          {value && showPreview && isImage && (
            <img
              src={value}
              alt={fileName || 'Загруженный файл'}
              className={styles.photo_preview}
            />
          )}

          <input
            type="text"
            value={value}
            readOnly
            placeholder={placeholder}
            disabled={disabled || loading}
            className={cn(styles.photo_upload_text, {
              [styles.input_error]: Boolean(error)
            })}
          />

          <label
            ref={ref}
            className={cn(styles.photo_upload_button, {
              [styles.photo_upload_button_disabled]: disabled || loading
            })}
          >
            {loading ? <Loader /> : 'Загрузить'}

            <input
              type="file"
              accept={accept}
              multiple={multiple}
              onChange={handleFileChange}
              disabled={disabled || loading}
              hidden
              className={styles.file_input}
            />
          </label>
        </div>

        {error && <p className={styles.error_text}>{error}</p>}
      </div>
    );
  }
);

FileUpload.displayName = 'FileUpload';

export default FileUpload;
