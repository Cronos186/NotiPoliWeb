import { Test, TestingModule } from '@nestjs/testing';
import { NoticiasService } from './noticias.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Noticia } from './noticia.entity';
import { Repository } from 'typeorm';

describe('NoticiasService', () => {
  let service: NoticiasService;
  let repository: Repository<Noticia>;

  const mockNoticia: Noticia = {
    id: 1,
    titulo: 'Noticia de prueba',
    categoria: 'Tecnología',
    imagen: 'https://example.com/imagen.jpg',
    descripcion: 'Descripción de prueba',
    contenido: 'Contenido completo de la noticia',
    fecha: '2024-01-15',
    autorEmail: 'autor@test.com',
    autorNombre: 'Autor Prueba',
  } as Noticia;

  const mockNoticiasArray: Noticia[] = [mockNoticia];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NoticiasService,
        {
          provide: getRepositoryToken(Noticia),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<NoticiasService>(NoticiasService);
    repository = module.get<Repository<Noticia>>(getRepositoryToken(Noticia));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of noticias', async () => {
      const result: Noticia[] = [];
      jest.spyOn(repository, 'find').mockResolvedValue(result);

      expect(await service.findAll()).toBe(result);
    });

    it('should return empty array when no noticias exist', async () => {
      jest.spyOn(repository, 'find').mockResolvedValue([]);
      const result = await service.findAll();
      expect(result).toEqual([]);
    });

    it('should call repository.find with no arguments', async () => {
      const findSpy = jest.spyOn(repository, 'find').mockResolvedValue([]);
      await service.findAll();
      expect(findSpy).toHaveBeenCalledWith();
    });
  });

  describe('findOne', () => {
    it('should return a single noticia', async () => {
      const result = new Noticia();
      jest.spyOn(repository, 'findOneBy').mockResolvedValue(result);

      expect(await service.findOne(1)).toBe(result);
    });

    it('should return null when noticia not found', async () => {
      jest.spyOn(repository, 'findOneBy').mockResolvedValue(null);
      const result = await service.findOne(999);
      expect(result).toBeNull();
    });

    it('should call repository.findOneBy with correct id', async () => {
      const findOneBySpy = jest.spyOn(repository, 'findOneBy').mockResolvedValue(null);
      await service.findOne(42);
      expect(findOneBySpy).toHaveBeenCalledWith({ id: 42 });
    });
  });

  describe('create', () => {
    it('should create and return a new noticia', async () => {
      const newNoticia = new Noticia();
      newNoticia.titulo = 'Nueva noticia';
      newNoticia.categoria = 'Deportes';
      jest.spyOn(repository, 'create').mockReturnValue(newNoticia);
      jest.spyOn(repository, 'save').mockResolvedValue(newNoticia);

      const result = await service.create(newNoticia);
      expect(result).toBe(newNoticia);
      expect(repository.create).toHaveBeenCalledWith(newNoticia);
      expect(repository.save).toHaveBeenCalledWith(newNoticia);
    });

    it('should handle save errors', async () => {
      const newNoticia = new Noticia();
      jest.spyOn(repository, 'create').mockReturnValue(newNoticia);
      jest.spyOn(repository, 'save').mockRejectedValue(new Error('Database error'));

      await expect(service.create(newNoticia)).rejects.toThrow('Database error');
    });

    it('should call create then save in sequence', async () => {
      const newNoticia = new Noticia();
      const callOrder: string[] = [];
      const createSpy = jest.spyOn(repository, 'create').mockImplementation((entity) => {
        callOrder.push('create');
        return newNoticia;
      });
      const saveSpy = jest.spyOn(repository, 'save').mockImplementation((entity) => {
        callOrder.push('save');
        return Promise.resolve(newNoticia);
      });

      await service.create(newNoticia);

      expect(callOrder).toEqual(['create', 'save']);
    });
  });

  describe('remove', () => {
    it('should call repository.delete with correct id', async () => {
      const deleteSpy = jest.spyOn(repository, 'delete').mockResolvedValue({ affected: 1, raw: {} });
      await service.remove(1);
      expect(deleteSpy).toHaveBeenCalledWith(1);
    });

    it('should handle delete when entity not found', async () => {
      const deleteSpy = jest.spyOn(repository, 'delete').mockResolvedValue({ affected: 0, raw: {} });
      await service.remove(999);
      expect(deleteSpy).toHaveBeenCalledWith(999);
    });

    it('should handle database errors on delete', async () => {
      jest.spyOn(repository, 'delete').mockRejectedValue(new Error('Foreign key constraint'));

      await expect(service.remove(1)).rejects.toThrow('Foreign key constraint');
    });

    it('should return void', async () => {
      jest.spyOn(repository, 'delete').mockResolvedValue({ affected: 1, raw: {} });
      const result = await service.remove(1);
      expect(result).toBeUndefined();
    });
  });
});