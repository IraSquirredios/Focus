import type { ElementWidgetProps, ElementWidgetType } from '@/types';
import type { ComponentType } from 'react';
import { forwardRef } from 'react';
import {
  Button,
  ButtonNoBorder,
  Checkbox,
  CheckboxList,
  DateInput,
  Divider,
  EmailInput,
  Header,
  Paragraph,
  PasswordInput,
  PollResultCard,
  ProgressChart,
  RadioInput,
  TelInput,
  TextContainer,
  TextInput,
  TextareaInput
} from './Elements';
import EmpCard from './Elements/EmpCard/EmpCard';
import Select from './Elements/Inputs/Select';

// TODO: согласовать пропсы виджетов с ElementWidgetProps: с реальными пропсами TextInput, ProgressChart, Select итп
// сейчас используем ослабленный тип, чтобы не менять рантайм.
const components: Record<ElementWidgetType, ComponentType<any>> = {
  select: Select,
  textInput: TextInput,
  textareaInput: TextareaInput,
  header: Header,
  passwordInput: PasswordInput,
  telInput: TelInput,
  emailInput: EmailInput,
  buttonNoBorder: ButtonNoBorder,
  button: Button,
  checkbox: Checkbox,
  dateInput: DateInput,
  radioInput: RadioInput,
  empCard: EmpCard,
  paragraph: Paragraph,
  checkboxList: CheckboxList,
  divider: Divider,
  pollResultCard: PollResultCard,
  progressChart: ProgressChart,
  textContainer: TextContainer
};

export const ElementWidgetCreator = forwardRef((props: ElementWidgetProps, ref) => {
  const type = props.type;
  const WidgetComponent = components[type];
  if (!WidgetComponent) return null;

  // @ts-ignore
  return <WidgetComponent ref={ref} {...props} />;
  // return <WidgetComponent ref={ref} {...props} {...widgetProps} />;
});
