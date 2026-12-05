import { NextFunction, Response } from "express";
import { CreateCategoryUseCase } from "../../../application/use-cases/category/CreateCategoryUseCase";
import { DeleteCategoryUseCase } from "../../../application/use-cases/category/DeleteCategoryUseCase";
import { GetCategoryUseCase } from "../../../application/use-cases/category/GetCategoryUseCase";
import { ListCategoriesUseCase } from "../../../application/use-cases/category/ListCategoriesUseCase";
import { UpdateCategoryUseCase } from "../../../application/use-cases/category/UpdateCategoryUseCase";
import {
  AuthenticatedRequest,
  getRouteParam,
  requireAuthenticatedUser,
} from "../types";

export class CategoryController {
  constructor(
    private readonly listCategoriesUseCase: ListCategoriesUseCase,
    private readonly getCategoryUseCase: GetCategoryUseCase,
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase
  ) {}

  async index(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const categories = await this.listCategoriesUseCase.execute(user.id);
      res.status(200).json({
        status: 200,
        message: "Categories sent successfully.",
        categories,
      });
    } catch (error) {
      next(error);
    }
  }

  async show(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      const category = await this.getCategoryUseCase.execute({ id, userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Category sent successfully.",
        category,
      });
    } catch (error) {
      next(error);
    }
  }

  async store(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const { name, description, budget, color, icon } = req.body ?? {};
      const category = await this.createCategoryUseCase.execute({
        userId: user.id,
        name,
        description,
        budget,
        color,
        icon,
      });
      res.status(201).json({
        status: 201,
        message: "Category registered successfully.",
        category,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      const { name, description, budget, color, icon } = req.body ?? {};
      const category = await this.updateCategoryUseCase.execute({
        id,
        userId: user.id,
        name,
        description,
        budget,
        color,
        icon,
      });
      res.status(200).json({
        status: 200,
        message: "Category updated successfully.",
        category,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      await this.deleteCategoryUseCase.execute({ id, userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Category deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}
