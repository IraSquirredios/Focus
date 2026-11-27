// import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
// import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Slider from '@mui/material/Slider';
import { useEffect, useState } from 'react';
import styles from './Slider.module.css';
import { Skill } from '@/pages/Search/Search';

// const Input = styled(MuiInput)`
//   width: 42px;
// `;

// type Values = { skill_id: string; value: string; label: string; labelShort?: string; range?: number[] };

type Props = {
  heading: string;
  values?: Skill;
  setValues: (arg: Skill) => void;
  disabled?: boolean;
};

const InputSlider = (props: Props) => {
  const [values, setValues] = useState<number[]>([0, 100]);
  const [minmax, setMinMax] = useState<number[]>([0, 100]);

  useEffect(() => {
    if (!props.values?.value) setValues([0, 100]);
    else if (props.values?.value === '15cc83fe-0da5-4daa-b28b-67f84c5a4f10') {
      setValues([0, 100]);
      setMinMax([0, 100]);
    } else {
      setValues([0, 2.5]);
      setMinMax([0, 2.5]);
    }
  }, [props.values?.value]);

  const handleInputChange = (value: string, index: number) => {
    if (index === 0) {
      if (Number(value) < 0) setValues([0, values[1]]);
      else if (minmax[1] === 100 && Number(value) > 100) setValues([100, values[1]]);
      else if (minmax[1] === 2.5 && Number(value) > 2.5) setValues([2.5, values[1]]);
      else if (minmax[1] === 100 && Number(value) > 100) setValues([100, values[1]]);
      else if (minmax[1] === 2.5 && Number(value) > 2.5) setValues([2.5, values[1]]);
      else setValues([value === '' ? 0 : Number(value), values[1]]);
    } else {
      if (Number(value) < 0) setValues([values[0], 0]);
      else if (minmax[1] === 100 && Number(value) > 100) setValues([values[0], 100]);
      else if (minmax[1] === 2.5 && Number(value) > 2.5) setValues([values[0], 2.5]);
      else if (minmax[1] === 100 && Number(value) > 100) setValues([values[0], 100]);
      else if (minmax[1] === 2.5 && Number(value) > 2.5) setValues([values[0], 2.5]);
      else setValues([values[0], value === '' ? 0 : Number(value)]);
    }
  };

  function valuetext(value: number) {
    return `${value}°C`;
  }

  const handleChange = (_event: Event, newValue: number | number[]) => {
    setValues(newValue as number[]);
  };

  useEffect(() => {
    const newSelected = Object.assign({}, props.values);
    newSelected.data = values;
    props.setValues(newSelected);
  }, [values]);

  return (
    <Box sx={{ width: '100%', marginTop: '16px' }}>
      <Typography id="input-slider" gutterBottom className={styles.heading}>
        {props.heading}
      </Typography>
      <div className={!props.disabled ? `${styles.container}` : `${styles.container} ${styles.container_disabled}`}>
        <div className={styles.inputs}>
          <div className={styles.input_container}>
            <input
              className={styles.input}
              value={values[0]}
              // size="small"
              onChange={(e) => handleInputChange(e.target.value, 0)}
              type="number"
              step={minmax[1] !== 100 ? 0.1 : 10}
              min={minmax[0]}
              // max={minmax[1]}
              max="2.5"
              // max={minmax[1]}
              // inputProps={{

              //   type: 'number',
              //   'aria-labelledby': 'input-slider'
              // }}
            />
            <span className={styles.unit} style={minmax[1] === 2.5 ? { display: 'none' } : {}}>
              %
            </span>
          </div>
          <div className={styles.input_container}>
            <input
              className={styles.input}
              value={values[1]}
              // size="small"
              onChange={(e) => handleInputChange(e.target.value, 1)}
              type="number"
              step={minmax[1] !== 100 ? 0.1 : 10}
              min={minmax[0]}
              max={minmax[1]}
              // inputProps={{
              //   step: 10,
              //   min: 0,
              //   max: 100,
              //   type: 'number',
              //   'aria-labelledby': 'input-slider'
              // }}
            />
            <span className={styles.unit} style={minmax[1] === 2.5 ? { display: 'none' } : {}}>
              %
            </span>
          </div>
        </div>
        <Slider
          max={minmax[1]}
          step={minmax[1] === 2.5 ? 0.1 : 1}
          getAriaLabel={() => 'Temperature range'}
          value={values}
          onChange={handleChange}
          valueLabelDisplay="auto"
          getAriaValueText={valuetext}
          className={styles.slider}
        />
      </div>
      {/* <Grid container spacing={2} alignItems="center">
        <Grid item></Grid>
        <Grid item xs></Grid>
        <Grid item></Grid>
      </Grid> */}
    </Box>
  );
};

export default InputSlider;
