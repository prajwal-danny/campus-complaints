import { FiShield } from "react-icons/fi";
import Logo from "./Logo";
import Layout from "./Layout";

export default function AuthShell({ text, children }) {
  return (
    <Layout>
      <div className="flex items-center justify-center px-4 pt-8">
        <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-[0_20px_60px_-25px_rgba(11,31,92,0.5)] bg-white">
          <div className="hidden md:flex flex-col justify-between bg-[#12286b] text-white p-9">
            <div>
              <div className="flex items-center gap-3">
                <Logo size={44} />
                <span className="font-display text-xl">CampusVoice</span>
              </div>
              <p className="flex items-center gap-3 text-[#d4a63a] text-xs tracking-widest mt-8">
                <span className="h-px w-8 bg-[#d4a63a]" /> A CAMPUS THAT LISTENS
              </p>
              <h2 className="font-display text-3xl lg:text-4xl font-semibold mt-3 leading-tight">
                Together, we make our campus better.
              </h2>
              <p className="text-sm text-white/75 mt-3">{text}</p>
            </div>
            <div className="flex justify-center my-6">
              <div className="rounded-full shadow-2xl shadow-black/40">
                <Logo size={200} />
              </div>
            </div>
            <p className="flex items-center gap-2 text-xs text-white/70">
              <FiShield className="text-[#d4a63a]" /> A transparent process, from report to
              resolution
            </p>
          </div>
          <div className="p-8 sm:p-12">{children}</div>
        </div>
      </div>
    </Layout>
  );
}