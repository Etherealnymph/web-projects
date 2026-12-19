.class public abstract Lcom/etherealnymph/courseflow/WeekSpec;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I

.field private static final RANGE:Ljava/util/regex/Pattern;


# direct methods
.method static constructor <clinit>()V
    .registers 1

    const-string v0, "(\\d{1,2})\\s*(?:[-\u2013\u2014~\u81f3]\\s*(\\d{1,2}))?"

    .line 12
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/WeekSpec;->RANGE:Ljava/util/regex/Pattern;

    return-void
.end method

.method public static covers(Ljava/util/ArrayList;I)Z
    .registers 6

    const/4 v0, 0x0

    if-nez p0, :cond_4

    return v0

    .line 93
    :cond_4
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_8
    :goto_8
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_3d

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$WeekRange;

    .line 94
    iget v2, v1, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    if-lt p1, v2, :cond_8

    iget v2, v1, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    if-le p1, v2, :cond_1d

    goto :goto_8

    :cond_1d
    const-string v2, "odd"

    .line 95
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    invoke-virtual {v2, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_2c

    rem-int/lit8 v2, p1, 0x2

    if-nez v2, :cond_2c

    goto :goto_8

    :cond_2c
    const-string v2, "even"

    .line 96
    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    const/4 v2, 0x1

    if-eqz v1, :cond_3c

    rem-int/lit8 v1, p1, 0x2

    if-ne v1, v2, :cond_3c

    goto :goto_8

    :cond_3c
    return v2

    :cond_3d
    return v0
.end method

.method public static format(Ljava/util/ArrayList;)Ljava/lang/String;
    .registers 7

    if-eqz p0, :cond_71

    .line 72
    invoke-interface {p0}, Ljava/util/List;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_9

    goto :goto_71

    .line 73
    :cond_9
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "all"

    const/4 v2, 0x0

    .line 75
    :goto_11
    invoke-interface {p0}, Ljava/util/List;->size()I

    move-result v3

    if-ge v2, v3, :cond_6c

    .line 76
    invoke-interface {p0, v2}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/Store$WeekRange;

    .line 77
    iget-object v4, v3, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    invoke-static {v4}, Lcom/etherealnymph/courseflow/Store;->normalizeParity(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    if-lez v2, :cond_2a

    const-string v5, ", "

    .line 78
    invoke-virtual {v0, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 79
    :cond_2a
    invoke-virtual {v4, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-nez v5, :cond_52

    const-string v1, "odd"

    .line 80
    invoke-virtual {v1, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_3e

    const-string v1, "\u5355\u5468 "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_51

    :cond_3e
    const-string v1, "even"

    .line 81
    invoke-virtual {v1, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_4c

    const-string v1, "\u53cc\u5468 "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_51

    :cond_4c
    const-string v1, "\u6bcf\u5468 "

    .line 82
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    :goto_51
    move-object v1, v4

    .line 85
    :cond_52
    iget v4, v3, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    iget v5, v3, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    if-ne v4, v5, :cond_5c

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    goto :goto_69

    .line 86
    :cond_5c
    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v4, "-"

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget v3, v3, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    :goto_69
    add-int/lit8 v2, v2, 0x1

    goto :goto_11

    .line 88
    :cond_6c
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    :cond_71
    :goto_71
    const-string p0, ""

    return-object p0
.end method

.method public static parse(Ljava/lang/String;)Ljava/util/ArrayList;
    .registers 16

    .line 17
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    if-nez p0, :cond_8

    return-object v0

    .line 19
    :cond_8
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    const v1, 0xff0c

    const/16 v2, 0x2c

    .line 20
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(CC)Ljava/lang/String;

    move-result-object p0

    const/16 v1, 0x3001

    .line 21
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(CC)Ljava/lang/String;

    move-result-object p0

    const v1, 0xff1b

    .line 22
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(CC)Ljava/lang/String;

    move-result-object p0

    const/16 v1, 0x3b

    .line 23
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(CC)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\u7b2c"

    const-string v2, ""

    .line 24
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\u5468\u6b21"

    .line 25
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\u5468"

    const-string v3, " "

    .line 26
    invoke-virtual {p0, v1, v3}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object p0

    const-string v1, ","

    .line 28
    invoke-virtual {p0, v1}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p0

    array-length v1, p0

    const/4 v3, 0x0

    const-string v4, "all"

    move v5, v3

    move-object v6, v4

    :goto_4a
    if-ge v5, v1, :cond_10a

    aget-object v7, p0, v5

    .line 29
    invoke-virtual {v7}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v8

    .line 30
    invoke-virtual {v8}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-eqz v9, :cond_5a

    goto/16 :goto_ee

    :cond_5a
    const-string v9, "\u6bcf"

    .line 31
    invoke-virtual {v8, v9}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v10

    const-string v11, "\u5168\u90e8"

    if-nez v10, :cond_6a

    invoke-virtual {v8, v11}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v10

    if-eqz v10, :cond_6b

    :cond_6a
    move-object v6, v4

    :cond_6b
    const-string v10, "\u5355"

    .line 32
    invoke-virtual {v8, v10}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v12

    if-eqz v12, :cond_75

    const-string v6, "odd"

    :cond_75
    const-string v12, "\u53cc"

    .line 33
    invoke-virtual {v8, v12}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v13

    if-eqz v13, :cond_7f

    const-string v6, "even"

    .line 34
    :cond_7f
    invoke-virtual {v8, v10, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v8, v12, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v8, v9, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v8

    .line 35
    invoke-virtual {v8, v11, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v8}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v8

    .line 36
    sget-object v9, Lcom/etherealnymph/courseflow/WeekSpec;->RANGE:Ljava/util/regex/Pattern;

    invoke-virtual {v9, v8}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v8

    move v9, v3

    .line 38
    :goto_9a
    invoke-virtual {v8}, Ljava/util/regex/Matcher;->find()Z

    move-result v10

    if-eqz v10, :cond_ec

    const/4 v9, 0x1

    .line 40
    invoke-virtual {v8, v9}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v10

    invoke-static {v10}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v10

    const/4 v11, 0x2

    .line 41
    invoke-virtual {v8, v11}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v12

    if-nez v12, :cond_b2

    move v11, v10

    goto :goto_ba

    :cond_b2
    invoke-virtual {v8, v11}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v11

    invoke-static {v11}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v11

    :goto_ba
    if-le v10, v11, :cond_bf

    move v14, v11

    move v11, v10

    move v10, v14

    :cond_bf
    if-lt v10, v9, :cond_d4

    const/16 v12, 0x3c

    if-gt v11, v12, :cond_d4

    .line 50
    new-instance v12, Lcom/etherealnymph/courseflow/Store$WeekRange;

    invoke-direct {v12}, Lcom/etherealnymph/courseflow/Store$WeekRange;-><init>()V

    .line 51
    iput v10, v12, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    .line 52
    iput v11, v12, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    .line 53
    iput-object v6, v12, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    .line 54
    invoke-virtual {v0, v12}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_9a

    .line 48
    :cond_d4
    new-instance p0, Ljava/lang/IllegalArgumentException;

    invoke-virtual {v7}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "\u5468\u6b21\u5fc5\u987b\u5728 1\u201360 \u4e4b\u95f4\uff1a"

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0

    :cond_ec
    if-eqz v9, :cond_f2

    :goto_ee
    add-int/lit8 v5, v5, 0x1

    goto/16 :goto_4a

    .line 56
    :cond_f2
    new-instance p0, Ljava/lang/IllegalArgumentException;

    invoke-virtual {v7}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "\u65e0\u6cd5\u8bc6\u522b\u5468\u6b21\uff1a"

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0

    :cond_10a
    return-object v0
.end method

.method public static stripForPreview(Ljava/lang/String;)Ljava/lang/String;
    .registers 4

    const-string v0, ""

    if-nez p0, :cond_5

    return-object v0

    :cond_5
    const-string v1, "!\\[[^\\]]*\\]\\(attachment:[^)]+\\)"

    const-string v2, "[\u56fe\u7247]"

    .line 123
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\\[[^\\]]*\\]\\(attachment:[^)]+\\)"

    const-string v2, "[\u9644\u4ef6]"

    .line 124
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "(?m)^#{1,3}\\s*"

    .line 125
    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "(?m)^>\\s?"

    .line 126
    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\\*\\*(.*?)\\*\\*"

    const-string v2, "$1"

    .line 127
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\\*(.*?)\\*"

    .line 128
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "__(.*?)__"

    .line 129
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "~~(.*?)~~"

    .line 130
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "==(.*?)=="

    .line 131
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\\[color=[^\\]]+\\](.*?)\\[/color\\]"

    .line 132
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\\[size=[^\\]]+\\](.*?)\\[/size\\]"

    .line 133
    invoke-virtual {p0, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "\\{:\\s*(left|center|right)\\s*\\}"

    .line 134
    invoke-virtual {p0, v1, v0}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    .line 135
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method
