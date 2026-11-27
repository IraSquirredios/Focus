interface Props {
  title?: string;
  fontSize?: string;
  lineHeight?: string;
  marginBottom?: string;
}

export const WidgetTitle = (props: Props) => {
  return props.title ? (
    <h3
      className="chart_title"
      style={{
        color: '#181B21',
        fontFamily: 'Gramatika Bold',
        fontSize: props.fontSize || '24px',
        fontWeight: 700,
        lineHeight: props.lineHeight || '32px',
        marginBottom: props.marginBottom || '16px'
      }}
    >
      {props.title}
    </h3>
  ) : (
    ''
  );
};
