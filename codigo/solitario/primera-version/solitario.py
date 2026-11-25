import random

def PrepareGame(game,deck):
    index=0
    for i in range (len (game)):
        for j in range (i,len(game)):
            card=deck[index]
            game[j].append(card)
            index+=1
    return game,deck[index:]


def PrintGame(game,cursor):
    print ("  ", end="|")
    for n in Orden:
        print (n[-1][2], end="|")
    print("")
    for i,c in zip(game, cursor):
        print(c, end="  ")
        if select1==game.index(i):
            print ("\033[32m",end="")
        for j in i:
            if i.index(j)+1==len(i):
                j[3]=0
            if j[3]==1:
                print('🂠', end=" ")
            else:
                if j[0]=='H' or j[0]=='D':
                    print(f"\033[31m{j[2]}\033[0m", end=" ") # color rojo 
                else:
                    print(f"\033[0m{j[2]}\033[0m", end=" ") # color negro
        if select1==game.index(i):
            print ("\033[0m",end="")
        print(" ")
                
def CheckCards():
    # busca en game[select1] una carta boca arriba que pueda colocarse
    # sobre una carta boca arriba en game[select2] con valor +1 y color contrario
    for i in game[select1]:
        if i[3] == 0:
            needed = i[1] + 1
            for j in game[select2]:
                if j[3] == 0 and j[1] == needed:
                    # comprobación mínima de color distinto (picas/trebol vs corazones/diamantes)
                    if (i[0] in ('S','C') and j[0] in ('H','D')) or (i[0] in ('H','D') and j[0] in ('S','C')):
                        return i, j
    return None, None






deck=[['S',1,'🂡',1],['S',2,'🂢',1],['S',3,'🂣',1],['S',4,'🂤',1],['S',5,'🂥',1],['S',6,'🂦',1],['S',7,'🂧',1],['S',8,'🂨',1],['S',9,'🂩',1],['S',10,'🂪',1],['S',11,'🂫',1],['S',12,'🂭',1],['S',13,'🂮',1],
      ['H',1,'🂱',1],['H',2,'🂲',1],['H',3,'🂳',1],['H',4,'🂴',1],['H',5,'🂵',1],['H',6,'🂶',1],['H',7,'🂷',1],['H',8,'🂸',1],['H',9,'🂹',1],['H',10,'🂺',1],['H',11,'🂻',1],['H',12,'🂽',1],['H',13,'🂾',1],
      ['C',1,'🃑',1],['C',2,'🃒',1],['C',3,'🃓',1],['C',4,'🃔',1],['C',5,'🃕',1],['C',6,'🃖',1],['C',7,'🃗',1],['C',8,'🃘',1],['C',9,'🃉',1],['C',10,'🃊',1],['C',11,'🃋',1],['C',12,'🃍',1],['C',13,'🃎',1],
      ['D',1,'🃁',1],['D',2,'🃂',1],['D',3,'🃃',1],['D',4,'🃄',1],['D',5,'🃅',1],['D',6,'🃆',1],['D',7,'🃇',1],['D',8,'🃈',1],['D',9,'🃙',1],['D',10,'🃚',1],['D',11,'🃛',1],['D',12,'🃝',1],['D',13,'🃞',1]]
game=[[],[],[],[],[],[],[]]
cursor=['☞',' ',' ',' ',' ',' ',' ']
Orden=[[['S',0,' ',1]],[['H',0,' ',1]],[['C',0,' ',1]],[['D',0,' ',1]]]
select1,select2=7,7






random.shuffle(deck)
game,deck=PrepareGame(game,deck)


while True:
    PrintGame(game,cursor)
    move=input("Mueva el cursor(w/s):")
    if move=='s':
        pos=cursor.pop()
        cursor.insert(0,pos)
    elif move=='w':
        pos=cursor.pop(0)
        cursor.append(pos)
    elif move=='d':
        if select1==7:
            select1=cursor.index('☞')
        elif select2==7 and select1!=cursor.index('☞'):
            select2=cursor.index('☞')
            carta1, carta2 = CheckCards()
            if carta1 is None:
                print("Movimiento no valido")
            else:
                print(carta1[2], carta2[2])
                move=game[select1][game[select1].index(carta1):]
                print(move)
                game[select2].extend(move)
                del game[select1][game[select1].index(carta1):]
            select1, select2 = 7, 7
    elif move=='a':
        if select1!=7:
            if game[select1][-1][3] == 0:
                for i in Orden:
                    if game[select1][-1][1]-1 == i[-1][1] and game[select1][-1][0]==i[-1][0]:
                        Orden[Orden.index(i)].append(game[select1][-1])
                        del game[select1][-1]
                select1=7

# 
                        
