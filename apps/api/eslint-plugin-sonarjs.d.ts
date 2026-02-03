declare module 'eslint-plugin-sonarjs' {
    import type { Linter } from 'eslint';
    const plugin: {
        configs: {
            recommended: Linter.Config;
        };
        rules: Record<string, unknown>;
    };
    export default plugin;
}
