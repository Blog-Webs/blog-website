import pandaImg from '../../assets/memojis/panda.jpg';
import coderImg from '../../assets/memojis/coder.jpg';
import scholarImg from '../../assets/memojis/scholar.jpg';
import sparkImg from '../../assets/memojis/spark.jpg';
import novaImg from '../../assets/memojis/nova.jpg';
import puppyImg from '../../assets/memojis/puppy.jpg';
import owlImg from '../../assets/memojis/owl.jpg';
import sharkImg from '../../assets/memojis/shark.jpg';
import unicornImg from '../../assets/memojis/unicorn.jpg';
import foxImg from '../../assets/memojis/fox.jpg';
import catImg from '../../assets/memojis/cat.jpg';
import botImg from '../../assets/memojis/bot.jpg';
import lunaImg from '../../assets/memojis/luna.jpg';

const MEMOJI_IMAGES = {
  'memo-panda': { src: pandaImg, alt: 'Panda 3D avatar' },
  'memo-coder': { src: coderImg, alt: 'Coder 3D avatar' },
  'memo-scholar': { src: scholarImg, alt: 'Scholar 3D avatar' },
  'memo-spark': { src: sparkImg, alt: 'Spark 3D avatar' },
  'memo-nova': { src: novaImg, alt: 'Nova 3D avatar' },
  'memo-puppy': { src: puppyImg, alt: 'Puppy 3D avatar' },
  'memo-owl': { src: owlImg, alt: 'Owl 3D avatar' },
  'memo-shark': { src: sharkImg, alt: 'Shark 3D avatar' },
  'memo-unicorn': { src: unicornImg, alt: 'Unicorn 3D avatar' },
  'memo-fox': { src: foxImg, alt: 'Fox 3D avatar' },
  'memo-cat': { src: catImg, alt: 'Cat 3D avatar' },
  'memo-bot': { src: botImg, alt: 'Bot 3D avatar' },
  'memo-luna': { src: lunaImg, alt: 'Luna 3D avatar' },
};

/**
 * Renders an original 3D clay-rendered Memoji-style profile avatar.
 */
export function MemojiAvatar({ id = 'memo-panda', size = 64, className = '' }) {
  const entry = MEMOJI_IMAGES[id] || MEMOJI_IMAGES['memo-panda'];

  return (
    <img
      src={entry.src}
      alt={entry.alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`object-cover select-none ${className}`}
      style={{
        width: size,
        height: size,
        display: 'block',
        flexShrink: 0,
      }}
    />
  );
}

export default MemojiAvatar;
