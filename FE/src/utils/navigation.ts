export const isActivePath = (currentPath: string, targetPath: string): boolean => {
    if (targetPath === '/') {
        return currentPath === '/';
    }
    return currentPath.startsWith(targetPath);
};

export const isActiveNav = (currentPath: string, targetPath: string): boolean => {
    return isActivePath(currentPath, targetPath) || 
           (targetPath === '/exams' && isActivePath(currentPath, '/exam'));
};
