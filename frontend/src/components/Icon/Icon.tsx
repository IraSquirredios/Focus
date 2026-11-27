import { ImgHTMLAttributes } from 'react';

interface IIconProps extends ImgHTMLAttributes<HTMLImageElement> {
  name: string;
  path: string;
  active?: boolean;
  isBlocked?: boolean;
}

const Icon = ({ name, path, isBlocked = false, active = false, ...props }: IIconProps) => {
  const iconName =
    active
      ? `${name}_active`
      : name;

  return isBlocked ? (
    <img
      src={`/imgs/sidebar/lock_icon.svg`}
      alt={'lock_icon'}
      {...props}
    />
  ) : (
     <img
        src={`/imgs/${path}/${iconName}.svg`}
        alt={name}
        {...props}
    />
  )
};

export default Icon;
