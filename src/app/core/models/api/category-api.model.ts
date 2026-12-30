export interface CategoryApi {

    readonly categoryId: number;

    readonly categoryName: string;

    readonly url: string;

    readonly firstChildren?: readonly CategoryApi[];

    readonly secondChildren?: readonly CategoryApi[];

    readonly thirdChild?: readonly CategoryApi[];

}