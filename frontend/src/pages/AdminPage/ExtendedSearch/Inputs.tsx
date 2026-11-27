import styles from './ExtendedSearch.module.css';

type Props = {
  lastName: string;
  firstName: string;
  middleName: string;
  email: string;
  phone: string;
  setLastName: (arg: string) => void;
  setFirstName: (arg: string) => void;
  setMiddleName: (arg: string) => void;
  setEmail: (arg: string) => void;
  setPhone: (arg: string) => void;
  find: () => void;
};

const Inputs = (props: Props) => {
  const getInputNumbersValue = (input: string) => {
    return input.replace(/\D/g, '');
  };

  const onPhoneInput = (value: string) => {
    let inputNumbersValue = getInputNumbersValue(value);
    let finalValue = inputNumbersValue;
    if (!inputNumbersValue.length) {
      props.setPhone(finalValue);
      return;
    }
    if (['7', '8', '9'].indexOf(inputNumbersValue[0]) > -1) {
      // рос номер
      if (inputNumbersValue[0] === '9') inputNumbersValue = '7' + inputNumbersValue;
      const firstSymbols = '+7';
      finalValue = firstSymbols;
      if (inputNumbersValue.length > 1) {
        finalValue += ' (' + inputNumbersValue.substring(1, 4);
      }
      if (inputNumbersValue.length >= 5) {
        finalValue += ') ' + inputNumbersValue.substring(4, 7);
      }
      if (inputNumbersValue.length >= 8) {
        finalValue += '-' + inputNumbersValue.substring(7, 9);
      }
      if (inputNumbersValue.length >= 10) {
        finalValue += '-' + inputNumbersValue.substring(9, 11);
      }
    } else {
      // не рос номер
      finalValue = '+' + inputNumbersValue.substring(0, 16);
    }
    props.setPhone(finalValue);
  };

  return (
    <div className={styles.inputs}>
      <label htmlFor="" className={styles.input_container}>
        <span className={styles.input_label}>Фамилия</span>
        <input
          onKeyDown={(e) => {
            if (e.key === 'Enter') props.find();
          }}
          type="text"
          className={styles.input}
          placeholder="Введите текст"
          onChange={(e) => props.setLastName(e.target.value)}
          value={props.lastName}
        />
      </label>
      <label htmlFor="" className={styles.input_container}>
        <span className={styles.input_label}>Имя</span>
        <input
          onKeyDown={(e) => {
            if (e.key === 'Enter') props.find();
          }}
          type="text"
          className={styles.input}
          placeholder="Введите текст"
          onChange={(e) => props.setFirstName(e.target.value)}
          value={props.firstName}
        />
      </label>
      <label htmlFor="" className={styles.input_container}>
        <span className={styles.input_label}>Отчество</span>
        <input
          onKeyDown={(e) => {
            if (e.key === 'Enter') props.find();
          }}
          type="text"
          className={styles.input}
          placeholder="Введите текст"
          onChange={(e) => props.setMiddleName(e.target.value)}
          value={props.middleName}
        />
      </label>
      <label htmlFor="" className={styles.input_container}>
        <span className={styles.input_label}>Почта</span>
        <input
          onKeyDown={(e) => {
            if (e.key === 'Enter') props.find();
          }}
          type="email"
          className={styles.input}
          placeholder="Введите текст"
          onChange={(e) => props.setEmail(e.target.value)}
          value={props.email}
        />
      </label>
      <label htmlFor="" className={styles.input_container}>
        <span className={styles.input_label}>Телефон</span>
        <input
          onKeyDown={(e) => {
            if (e.key === 'Enter') props.find();
          }}
          type="tel"
          className={styles.input}
          id="tel-input"
          placeholder="+ 7 (___) ___-__-__"
          onChange={(e) => {
            onPhoneInput(e.target.value);
            // props.setPhone(e.target.value);
          }}
          value={props.phone}
          maxLength={18}
        />
      </label>
    </div>
  );
};

export default Inputs;
