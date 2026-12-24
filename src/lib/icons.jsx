import React from 'react';

const Icon = ({ children }) => <svg className="icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
export const Arrow = () => <Icon><path d="M4 10h12M11 5l5 5-5 5" /></Icon>;
export const Back = () => <Icon><path d="M16 10H4M9 5l-5 5 5 5" /></Icon>;
export const Play = () => <Icon><path d="M5 3.500l11 6.500-11 6.500z" fill="currentColor" /></Icon>;
export const Playable = () => <svg className="icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M10 0a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM7.5 5.5v9l7.5-4.5z" /></svg>;
export const Close = () => <Icon><path d="M5 5l10 10M15 5L5 15" /></Icon>;
export const Expand = () => <Icon><path d="M12 4h4v4M16 4l-5 5M8 16H4v-4M4 16l5-5" /></Icon>;
export const Out = () => <Icon><path d="M6 14L15 5M8 5h7v7" /></Icon>;
