import downloadIcon from '../../../assets/icons/icon-download.svg';
import dotsIcon from '../../../assets/icons/icon-dots.svg';

export function ProfileActions() {
  return (
    <div className="flex -translate-y-1.5 gap-2">
      <button
        className="
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-lg
          bg-goku
          transition
          hover:bg-gohan
        "
        type="button"
        aria-label="Скачать"
      >
        <img
          className="h-5 w-5"
          src={downloadIcon}
          alt=""
          aria-hidden="true"
        />
      </button>

      <button
        className="
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-lg
          bg-goku
          transition
          hover:bg-gohan
        "
        type="button"
        aria-label="Дополнительные действия"
      >
        <img
          className="h-5 w-5"
          src={dotsIcon}
          alt=""
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
