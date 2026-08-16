import uuid
from datetime import datetime

# 59 itens base
base_items = [
    # Pizzas (14)
    ('Pizza Margherita', 'Molho de tomate, mussarela, manjericao fresco', 'Pizzas', 'cozinha', 45.90),
    ('Pizza Calabresa', 'Calabresa fatiada, cebola, mussarela', 'Pizzas', 'cozinha', 42.90),
    ('Pizza Quatro Queijos', 'Mussarela, gorgonzola, provolone, parmesao', 'Pizzas', 'cozinha', 52.90),
    ('Pizza Frango com Catupiry', 'Frango desfiado, catupiry, mussarela', 'Pizzas', 'cozinha', 48.90),
    ('Pizza Portuguesa', 'Presunto, ovos, cebola, azeitona, mussarela', 'Pizzas', 'cozinha', 49.90),
    ('Pizza Pepperoni', 'Molho de tomate, mussarela e pepperoni', 'Pizzas', 'cozinha', 54.90),
    ('Pizza Vegetariana', 'Tomate, cebola roxa, pimentao, milho e azeitona', 'Pizzas', 'cozinha', 47.90),
    ('Pizza Toscana', 'Linguica toscana, cebola e queijo', 'Pizzas', 'cozinha', 52.90),
    ('Pizza Atum', 'Atum, cebola, milho e mussarela', 'Pizzas', 'cozinha', 51.90),
    ('Pizza Palmito', 'Palmito, tomate e oregano', 'Pizzas', 'cozinha', 48.90),
    ('Pizza Bacon com Cheddar', 'Bacon crocante, cheddar e mussarela', 'Pizzas', 'cozinha', 55.90),
    ('Pizza Rucula com Tomate Seco', 'Mussarela, rucula e tomate seco', 'Pizzas', 'cozinha', 52.90),
    ('Pizza 4 Queijos Premium', 'Mussarela, provolone, gorgonzola e parmesao', 'Pizzas', 'cozinha', 56.90),
    ('Pizza Margherita Especial', 'Tomate, mussarela de bufala e manjericao', 'Pizzas', 'cozinha', 49.90),
    # Entradas (4)
    ('Bruschetta', 'Pao italiano, tomate, manjericao, alho', 'Entradas', 'cozinha', 24.90),
    ('Carpaccio', 'Finas fatias de file, rucula, parmesao', 'Entradas', 'cozinha', 38.90),
    ('Caldo de Cana', 'Cana moida na hora', 'Entradas', 'cozinha', 8.90),
    ('Pastel de Queijo', '3 unidades fritas na hora', 'Entradas', 'cozinha', 12.90),
    # Lanches (4)
    ('X-Burger', 'Hamburguer artesanal, queijo, alface, tomate', 'Lanches', 'cozinha', 28.90),
    ('X-Salada', 'Hamburguer, queijo, alface, tomate, maionese', 'Lanches', 'cozinha', 26.90),
    ('Duplo Bacon', 'Dois hamburgueres, bacon crocante, cheddar', 'Lanches', 'cozinha', 36.90),
    ('Misto Quente', 'Presunto e queijo na prensa', 'Lanches', 'cozinha', 16.90),
    # Massas (4)
    ('Lasanha Bolonhesa', 'Massa fresca, molho bolonhesa, queijo gratinado', 'Massas', 'cozinha', 38.90),
    ('Fettuccine Alfredo', 'Massa fresca ao molho branco com frango', 'Massas', 'cozinha', 36.90),
    ('Ravioli de Ricota', 'Recheado com ricotta, molho pomodoro', 'Massas', 'cozinha', 34.90),
    ('Nhoque ao Pesto', 'Nhoque macio com molho pesto de manjericao', 'Massas', 'cozinha', 32.90),
    # Pratos (5)
    ('Strogonoff de Frango', 'Frango ao creme, arroz e batata palha', 'Pratos', 'cozinha', 31.90),
    ('File a Parmegiana', 'File empanado, molho e queijo gratinado', 'Pratos', 'cozinha', 39.90),
    ('Moqueca de Peixe', 'Peixe, leite de coco, dende e pimentao', 'Pratos', 'cozinha', 44.90),
    ('Bife Acebolado', 'Bife grelhado com arroz e feijao', 'Pratos', 'cozinha', 33.90),
    ('Prato Executivo de Frango', 'Frango grelhado, arroz, feijao e salada', 'Pratos', 'cozinha', 29.90),
    # Bebidas (24)
    ('Guarana Antarctica 600ml', 'Refrigerante gelado', 'Bebidas', 'bar', 8.50),
    ('Guarana Antarctica Lata', 'Refrigerante gelado', 'Bebidas', 'bar', 6.50),
    ('Sprite 600ml', 'Refrigerante de limao', 'Bebidas', 'bar', 8.90),
    ('Fanta Laranja 600ml', 'Refrigerante de laranja', 'Bebidas', 'bar', 8.90),
    ('Agua Mineral 500ml', 'Com ou sem gas', 'Bebidas', 'bar', 4.90),
    ('Agua com Gas 500ml', 'Agua mineral gaseificada', 'Bebidas', 'bar', 5.90),
    ('Coca-Cola Lata', 'Refrigerante gelado', 'Bebidas', 'bar', 6.90),
    ('Coca-Cola 600ml', 'Refrigerante gelado', 'Bebidas', 'bar', 8.90),
    ('Coca-Cola 1L', 'Refrigerante gelado', 'Bebidas', 'bar', 11.90),
    ('Suco Natural 500ml', 'Laranja, limao ou maracuja', 'Bebidas', 'bar', 12.90),
    ('Suco de Laranja 500ml', 'Suco natural de laranja', 'Bebidas', 'bar', 13.90),
    ('Suco de Maracuja 500ml', 'Suco natural de maracuja', 'Bebidas', 'bar', 13.90),
    ('Suco de Acerola 500ml', 'Suco natural de acerola', 'Bebidas', 'bar', 13.90),
    ('Suco de Abacaxi 500ml', 'Suco natural com hortela', 'Bebidas', 'bar', 13.90),
    ('Chopp Pilsen 300ml', 'Chopp gelado', 'Bebidas', 'bar', 9.90),
    ('Cerveja Long Neck', 'Cerveja gelada', 'Bebidas', 'bar', 9.90),
    ('Caipirinha', 'Limao, cachaca e acucar', 'Bebidas', 'bar', 15.90),
    ('Caipirosca de Limao', 'Vodka, limao e acucar', 'Bebidas', 'bar', 18.90),
    ('Mojito', 'Rum, hortela, limao e soda', 'Bebidas', 'bar', 19.90),
    ('Limonada Suica', 'Limao, creme de leite e agua com gas', 'Bebidas', 'bar', 14.90),
    ('Limonada Tradicional', 'Limao taiti, agua e acucar', 'Bebidas', 'bar', 11.90),
    ('Agua de Coco 300ml', 'Agua de coco gelada natural', 'Bebidas', 'bar', 9.90),
    ('Chopp Escuro 300ml', 'Chopp escuro gelado', 'Bebidas', 'bar', 12.90),
    ('Cha Gelado de Pessego', 'Cha gelado com pessego', 'Bebidas', 'bar', 10.90),
    # Sobremesas (8)
    ('Petit Gateau', 'Bolinho de chocolate com sorvete de creme', 'Sobremesas', 'cozinha', 22.90),
    ('Pudim', 'Pudim de leite condensado caseiro', 'Sobremesas', 'cozinha', 15.90),
    ('Mousse de Maracuja', 'Creme aerado com calda de maracuja', 'Sobremesas', 'cozinha', 14.90),
    ('Torta Holandesa', 'Biscoito, chocolate, creme, chantilly', 'Sobremesas', 'cozinha', 18.90),
]

# 91 itens extras com nomes reais
extra_items = [
    # Mais Pizzas (14)
    ('Pizza Napolitana', 'Tomate, mussarela, anchova e oregano', 'Pizzas', 'cozinha', 51.90),
    ('Pizza Frango com Bacon', 'Frango, bacon crocante e cheddar', 'Pizzas', 'cozinha', 53.90),
    ('Pizza Camarao', 'Camarao ao alho, mussarela e cebola', 'Pizzas', 'cozinha', 62.90),
    ('Pizza Mexicana', 'Carne moida, jalapeno, milho e pimenta', 'Pizzas', 'cozinha', 54.90),
    ('Pizza Strogonoff', 'Frango ao molho strogonoff, batata palha', 'Pizzas', 'cozinha', 55.90),
    ('Pizza Brigadeiro', 'Chocolate, brigadeiro e granulado', 'Pizzas', 'cozinha', 48.90),
    ('Pizza Romeu e Julieta', 'Mussarela e goiabada cremosa', 'Pizzas', 'cozinha', 47.90),
    ('Pizza Banana com Canela', 'Banana, canela, acucar e mussarela', 'Pizzas', 'cozinha', 46.90),
    ('Pizza Carne Seca', 'Carne seca desfiada, cebola caramelizada', 'Pizzas', 'cozinha', 57.90),
    ('Pizza Italiana', 'Salaminho, azeitona, cogumelo e mussarela', 'Pizzas', 'cozinha', 56.90),
    ('Pizza Especial da Casa', 'Ingredientes premium da estacao', 'Pizzas', 'cozinha', 59.90),
    ('Pizza Cogumelos', 'Shitake, shimeji, cogumelo paris e brie', 'Pizzas', 'cozinha', 55.90),
    ('Pizza Bianca', 'Azeite, alho, mussarela e ervas finas', 'Pizzas', 'cozinha', 50.90),
    ('Pizza Alho e Ervas', 'Alho poro, ervas finas e mussarela', 'Pizzas', 'cozinha', 49.90),
    # Mais Entradas (10)
    ('Batata Frita', 'Porcao de batata frita crocante com molho', 'Entradas', 'cozinha', 22.90),
    ('Mandioca Frita', 'Mandioca frita crocante com manteiga de ervas', 'Entradas', 'cozinha', 21.90),
    ('Bolinho de Bacalhau', '6 unidades crocantes com aioli', 'Entradas', 'cozinha', 32.90),
    ('Coxinha de Frango', '4 unidades crocantes', 'Entradas', 'cozinha', 19.90),
    ('Pao de Alho Gratinado', 'Pao italiano com manteiga, alho e queijo', 'Entradas', 'cozinha', 16.90),
    ('Calabresa Acebolada', 'Calabresa fatiada grelhada com cebola', 'Entradas', 'cozinha', 26.90),
    ('Frango na Brasa', 'Meio frango grelhado com temperos', 'Entradas', 'cozinha', 34.90),
    ('Bolinho de Carne', '6 unidades com molho barbecue', 'Entradas', 'cozinha', 24.90),
    ('Pasteis Sortidos', '4 pasteis sortidos fritos na hora', 'Entradas', 'cozinha', 22.90),
    ('Toras de Mandioca', 'Mandioca cozida com manteiga e sal', 'Entradas', 'cozinha', 17.90),
    # Mais Lanches (12)
    ('X-Tudo', 'Hamburguer, ovo, bacon, queijo, alface, tomate', 'Lanches', 'cozinha', 38.90),
    ('Chicken Burger', 'Frango crocante, alface, tomate, maionese', 'Lanches', 'cozinha', 30.90),
    ('Veggie Burger', 'Hamburguer de grao-de-bico, alface, tomate', 'Lanches', 'cozinha', 28.90),
    ('Smash Burger', 'Dois discos de carne, cheddar e picles', 'Lanches', 'cozinha', 36.90),
    ('Hot Dog Especial', 'Salsicha, mostarda, ketchup, maionese e batata palha', 'Lanches', 'cozinha', 20.90),
    ('Bauru', 'Rosbife, queijo, tomate e oregano', 'Lanches', 'cozinha', 24.90),
    ('Sanduiche de Frango', 'Frango grelhado, alface e tomate', 'Lanches', 'cozinha', 22.90),
    ('Club Sandwich', 'Frango, bacon, ovo, alface e tomate', 'Lanches', 'cozinha', 32.90),
    ('Wrap de Frango', 'Tortilla, frango, cream cheese e salada', 'Lanches', 'cozinha', 26.90),
    ('Wrap Vegetariano', 'Tortilla, legumes grelhados e hummus', 'Lanches', 'cozinha', 24.90),
    ('Panini Presunto', 'Panini tostado com presunto e queijo', 'Lanches', 'cozinha', 21.90),
    ('Panini Caprese', 'Panini tostado com tomate, mussarela e manjericao', 'Lanches', 'cozinha', 23.90),
    # Mais Massas (8)
    ('Espaguete ao Sugo', 'Massa com molho de tomate fresco e manjericao', 'Massas', 'cozinha', 32.90),
    ('Penne ao Arrabiata', 'Penne com molho apimentado de tomate', 'Massas', 'cozinha', 33.90),
    ('Tagliatelle ao Funghi', 'Massa larga com cogumelos e creme', 'Massas', 'cozinha', 39.90),
    ('Lasanha de Frango', 'Camadas de frango, molho branco e queijo', 'Massas', 'cozinha', 37.90),
    ('Canelone Ricota Espinafre', 'Canelone recheado gratinado ao forno', 'Massas', 'cozinha', 35.90),
    ('Espaguete Carbonara', 'Massa, ovo, pancetta e parmesao', 'Massas', 'cozinha', 38.90),
    ('Pappardelle ao Ragu', 'Massa larga com ragu de carne bovina', 'Massas', 'cozinha', 42.90),
    ('Rigatoni ao Quatro Queijos', 'Massa com molho quatro queijos gratinado', 'Massas', 'cozinha', 37.90),
    # Mais Pratos (15)
    ('Frango Grelhado com Legumes', 'File de frango, legumes grelhados e arroz', 'Pratos', 'cozinha', 33.90),
    ('Salmao Grelhado', 'File de salmao com limao, arroz e salada', 'Pratos', 'cozinha', 54.90),
    ('Tilapia Grelhada', 'File de tilapia grelhado com arroz e legumes', 'Pratos', 'cozinha', 39.90),
    ('Picanha na Brasa', 'Fatias de picanha com arroz, feijao e vinagrete', 'Pratos', 'cozinha', 59.90),
    ('Costela no Bafo', 'Costela bovina cozida lentamente com mandioca', 'Pratos', 'cozinha', 64.90),
    ('Feijoada Completa', 'Feijao preto, carnes, arroz, couve e laranja', 'Pratos', 'cozinha', 42.90),
    ('Carne Seca com Mandioca', 'Carne seca desfiada, mandioca e vinagrete', 'Pratos', 'cozinha', 44.90),
    ('Frango ao Molho de Maracuja', 'Frango com molho agridoce de maracuja e arroz', 'Pratos', 'cozinha', 36.90),
    ('Medalhao de File', 'Dois medalhoes ao molho madeira com pure', 'Pratos', 'cozinha', 52.90),
    ('Camarao ao Alho e Oleo', 'Camarao grande ao alho com arroz e pirao', 'Pratos', 'cozinha', 58.90),
    ('Peixe ao Molho de Limao', 'Peixe do dia ao molho de limao e alcaparras', 'Pratos', 'cozinha', 48.90),
    ('Escondidinho de Carne Seca', 'Carne seca, pure de mandioca e queijo gratinado', 'Pratos', 'cozinha', 41.90),
    ('Frango Xadrez', 'Frango com pimentoes coloridos e castanha', 'Pratos', 'cozinha', 34.90),
    ('Bife a Cavalo', 'Bife grelhado com ovo, arroz e feijao', 'Pratos', 'cozinha', 36.90),
    ('Pato no Tucupi', 'Pato ao molho tucupi com jambu e arroz', 'Pratos', 'cozinha', 54.90),
    # Mais Bebidas (18)
    ('Vinho Tinto Taca', 'Vinho tinto seco da casa', 'Bebidas', 'bar', 22.90),
    ('Vinho Branco Taca', 'Vinho branco suave da casa', 'Bebidas', 'bar', 22.90),
    ('Sangria da Casa', 'Vinho, frutas e especiarias', 'Bebidas', 'bar', 28.90),
    ('Cerveja Artesanal IPA', 'IPA artesanal gelada 350ml', 'Bebidas', 'bar', 18.90),
    ('Cerveja Artesanal Stout', 'Stout escura artesanal 350ml', 'Bebidas', 'bar', 18.90),
    ('Whisky com Gelo', 'Dose de whisky escoces com gelo', 'Bebidas', 'bar', 28.90),
    ('Gin Tonica', 'Gin com agua tonica e limao siciliano', 'Bebidas', 'bar', 25.90),
    ('Aperol Spritz', 'Aperol, espumante e laranja', 'Bebidas', 'bar', 26.90),
    ('Negroni', 'Gin, Campari e vermute rosso', 'Bebidas', 'bar', 29.90),
    ('Vitamina de Banana', 'Banana, leite e mel', 'Bebidas', 'bar', 14.90),
    ('Vitamina de Morango', 'Morango, leite e acucar', 'Bebidas', 'bar', 15.90),
    ('Shake de Chocolate', 'Sorvete de chocolate com leite e calda', 'Bebidas', 'bar', 18.90),
    ('Kombucha de Gengibre', 'Bebida fermentada probiotica com gengibre', 'Bebidas', 'bar', 16.90),
    ('Red Bull Lata', 'Energetico gelado', 'Bebidas', 'bar', 14.90),
    ('Monster Energy', 'Energetico gelado 473ml', 'Bebidas', 'bar', 15.90),
    ('Suco de Goiaba 500ml', 'Suco natural de goiaba', 'Bebidas', 'bar', 13.90),
    ('Suco de Manga 500ml', 'Suco natural de manga', 'Bebidas', 'bar', 13.90),
    ('Caldo de Frango 300ml', 'Caldo quente de frango com legumes', 'Bebidas', 'bar', 11.90),
    # Mais Sobremesas (14)
    ('Bolo de Cenoura com Ganache', 'Fatia de bolo com cobertura de chocolate', 'Sobremesas', 'cozinha', 13.90),
    ('Bolo de Brigadeiro', 'Fatia de bolo com cobertura de brigadeiro', 'Sobremesas', 'cozinha', 14.90),
    ('Cheesecake de Morango', 'Base de biscoito, creme e calda de morango', 'Sobremesas', 'cozinha', 18.90),
    ('Panna Cotta', 'Creme italiano com calda de frutas vermelhas', 'Sobremesas', 'cozinha', 17.90),
    ('Tiramisu', 'Mascarpone, cafe, savoiardi e cacau', 'Sobremesas', 'cozinha', 19.90),
    ('Fondue de Chocolate', 'Chocolate belga com frutas e marshmallow', 'Sobremesas', 'cozinha', 32.90),
    ('Creme Brule', 'Creme frances caramelizado na hora', 'Sobremesas', 'cozinha', 18.90),
    ('Brigadeiro Gourmet', '3 unidades de brigadeiro artesanal', 'Sobremesas', 'cozinha', 12.90),
    ('Bolo de Limao', 'Fatia de bolo com cobertura de limao siciliano', 'Sobremesas', 'cozinha', 13.90),
    ('Acai 300ml', 'Acai com granola, banana e mel', 'Sobremesas', 'cozinha', 21.90),
    ('Profiteroles', 'Bomba de creme com calda de chocolate quente', 'Sobremesas', 'cozinha', 20.90),
    ('Sorvete de Nutella', 'Bola de sorvete de nutella com farofa', 'Sobremesas', 'cozinha', 17.90),
    ('Quindim', 'Docinho de coco e gema assado na hora', 'Sobremesas', 'cozinha', 9.90),
    ('Pavlova de Frutas', 'Merengue crocante com chantilly e frutas', 'Sobremesas', 'cozinha', 22.90),
]

# Validacao: deve dar exatamente 150
all_items = base_items + extra_items
assert len(all_items) == 150, f'ERRO: esperado 150 itens, encontrado {len(all_items)} (base={len(base_items)}, extra={len(extra_items)})'

companies = [48, 49, 50]
rows = []
now = datetime(2026, 6, 26, 1, 35, 2)

for empresa_id in companies:
    for idx, item in enumerate(all_items, start=1):
        nome, descricao, categoria, setor, preco = item
        prefix = {48: '480', 49: '490', 50: '500'}[empresa_id]
        codigo = f'{prefix}{idx:03d}'
        item_id = str(uuid.uuid4())
        created_at = now.strftime('%Y-%m-%d %H:%M:%S')
        updated_at = created_at
        rows.append((item_id, codigo, empresa_id, nome, descricao, preco, 0.00, categoria, None, 'normal', 'NULL', setor, 'NULL', 1, 'NULL', created_at, updated_at))

sql_lines = [
    'INSERT INTO `cardapio_itens` (`id`, `codigo`, `empresa_id`, `nome`, `descricao`, `preco`, `custo`, `categoria`, `imagem`, `tipo`, `itens_combo`, `setor`, `setor_impressao`, `visivel_cardapio`, `estoque_item_id`, `created_at`, `updated_at`) VALUES'
]
for i, row in enumerate(rows):
    values = [
        f"'{row[0]}'",
        f"'{row[1]}'",
        str(row[2]),
        "'" + row[3].replace("'", "\\'") + "'",
        "'" + row[4].replace("'", "\\'") + "'",
        f"{row[5]:.2f}",
        f"{row[6]:.2f}",
        f"'{row[7]}'",
        'NULL' if row[8] is None else f"'{row[8]}'",
        f"'{row[9]}'",
        row[10],
        f"'{row[11]}'",
        row[12],
        str(row[13]),
        row[14],
        f"'{row[15]}'",
        f"'{row[16]}'",
    ]
    suffix = ',' if i < len(rows) - 1 else ';'
    sql_lines.append('(' + ', '.join(values) + ')' + suffix)

with open(r'c:\xampp\htdocs\RestPro\database\seeders\cardapio_itens_refatorado.sql', 'w', encoding='utf-8') as f:
    f.write('\n'.join(sql_lines))

print(f'Wrote {len(rows)} rows to database/seeders/cardapio_itens_refatorado.sql')
print(f'  base_items : {len(base_items)}')
print(f'  extra_items: {len(extra_items)}')
print(f'  total/empresa: {len(all_items)}')
print(f'  total geral  : {len(rows)}')
