import Image from 'next/image';
export function Mascot({ small = false }: { small?: boolean }) {
  return (
    <Image
      src="/illustrations/couple.svg"
      width={640}
      height={460}
      alt="Thỏ Hồng và Gấu Kem cùng mở hộp quà tình yêu"
      className={small ? 'mascot small' : 'mascot'}
      priority={!small}
    />
  );
}
