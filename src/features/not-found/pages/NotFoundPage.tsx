import { HomeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';

import notFoundImage from '@/assets/images/not-found.svg';
import { Button } from '@/component/button';
import { ROUTES } from '@/constant/routes';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <main className="grid min-h-dvh place-items-center bg-bg p-4 sm:p-8">
      <section
        aria-labelledby="not-found-title"
        className="flex w-full max-w-[744px] flex-col items-center rounded-3xl border border-line bg-panel px-5 py-10 text-center shadow-panel sm:py-14"
      >
        <img src={notFoundImage} alt="۴۰۴" width={320} height={235} className="h-auto max-w-full" />
        <h1 id="not-found-title" className="mt-6 text-3xl font-bold text-heading sm:text-4xl">
          صفحه پیدا نشد
        </h1>
        <p className="mt-4 text-base text-ink-soft sm:text-xl">
          این آدرس به صفحه‌ای در پنل سانا نمی‌رسد.
        </p>
        <Button
          variant="primary"
          size="large"
          className="mt-8 h-14 w-full max-w-[380px]"
          icon={<HomeOutlined aria-hidden />}
          onClick={() => void navigate(ROUTES.HOME, { replace: true })}
        >
          بازگشت به خانه
        </Button>
      </section>
    </main>
  );
};
