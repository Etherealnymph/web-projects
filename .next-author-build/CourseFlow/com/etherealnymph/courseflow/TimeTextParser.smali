.class public abstract Lcom/etherealnymph/courseflow/TimeTextParser;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field private static final FULL:Ljava/util/regex/Pattern;

.field private static final MONTH_DAY:Ljava/util/regex/Pattern;

.field private static final MONTH_DAY_DOT:Ljava/util/regex/Pattern;

.field private static final RELATIVE:Ljava/util/regex/Pattern;

.field private static final TIME:Ljava/util/regex/Pattern;


# direct methods
.method static constructor <clinit>()V
    .registers 1

    const-string v0, "(20\\d{2})\\s*[-/.\u5e74]\\s*(\\d{1,2})\\s*[-/.\u6708]\\s*(\\d{1,2})\\s*\u65e5?\\s*(?:(\u4e0a\u5348|\u4e0b\u5348|\u665a\u4e0a|\u4e2d\u5348)?\\s*(\\d{1,2})\\s*[:\uff1a\u70b9\u65f6]\\s*(\\d{1,2})?\\s*\u5206?)?"

    .line 12
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/TimeTextParser;->FULL:Ljava/util/regex/Pattern;

    const-string v0, "(?<!\\d)(\\d{1,2})\\s*\u6708\\s*(\\d{1,2})\\s*\u65e5?"

    .line 15
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/TimeTextParser;->MONTH_DAY:Ljava/util/regex/Pattern;

    const-string v0, "(\u4e0a\u5348|\u4e0b\u5348|\u665a\u4e0a|\u4e2d\u5348)?\\s*(\\d{1,2})\\s*[:\uff1a\u70b9\u65f6]\\s*(\\d{1,2})?\\s*\u5206?"

    .line 17
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/TimeTextParser;->TIME:Ljava/util/regex/Pattern;

    const-string v0, "(\u4eca\u5929|\u4eca\u65e5|\u660e\u5929|\u660e\u65e5|\u540e\u5929|\u5927\u540e\u5929)"

    .line 19
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/TimeTextParser;->RELATIVE:Ljava/util/regex/Pattern;

    const-string v0, "(?<!\\d)(\\d{1,2})\\.(\\d{1,2})(?!\\d)"

    .line 20
    invoke-static {v0}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/TimeTextParser;->MONTH_DAY_DOT:Ljava/util/regex/Pattern;

    return-void
.end method

.method private static adjustHour(ILjava/lang/String;)I
    .registers 4

    if-nez p1, :cond_3

    return p0

    :cond_3
    const-string v0, "\u4e0b\u5348"

    .line 116
    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    const/16 v1, 0xc

    if-nez v0, :cond_15

    const-string v0, "\u665a\u4e0a"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_19

    :cond_15
    if-ge p0, v1, :cond_19

    add-int/2addr p0, v1

    return p0

    :cond_19
    const-string v0, "\u4e2d\u5348"

    .line 117
    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_26

    const/16 p1, 0xb

    if-ge p0, p1, :cond_26

    add-int/2addr p0, v1

    :cond_26
    return p0
.end method

.method public static parse(Ljava/lang/String;)J
    .registers 15

    const-wide/16 v0, 0x0

    if-eqz p0, :cond_192

    .line 25
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_10

    goto/16 :goto_192

    .line 26
    :cond_10
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    .line 27
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v2

    .line 29
    sget-object v3, Lcom/etherealnymph/courseflow/TimeTextParser;->FULL:Ljava/util/regex/Pattern;

    invoke-virtual {v3, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v3

    .line 30
    invoke-virtual {v3}, Ljava/util/regex/Matcher;->find()Z

    move-result v4

    const/4 v5, 0x0

    const/4 v6, 0x1

    const/4 v7, 0x2

    const/4 v8, 0x3

    if-eqz v4, :cond_76

    .line 31
    invoke-virtual {v3, v6}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object p0

    invoke-static {p0}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result p0

    .line 32
    invoke-virtual {v3, v7}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v2

    invoke-static {v2}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v2

    .line 33
    invoke-virtual {v3, v8}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v4

    .line 36
    :try_start_40
    invoke-static {p0, v2, v4}, Ljava/time/LocalDate;->of(III)Ljava/time/LocalDate;

    move-result-object p0
    :try_end_44
    .catch Ljava/lang/Exception; {:try_start_40 .. :try_end_44} :catch_75

    const/4 v0, 0x5

    .line 42
    invoke-virtual {v3, v0}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v1

    if-eqz v1, :cond_70

    .line 43
    invoke-virtual {v3, v0}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v0

    const/4 v1, 0x6

    .line 44
    invoke-virtual {v3, v1}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v2

    if-nez v2, :cond_5b

    goto :goto_63

    :cond_5b
    invoke-virtual {v3, v1}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v5

    :goto_63
    const/4 v1, 0x4

    .line 45
    invoke-virtual {v3, v1}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v1

    invoke-static {v0, v1}, Lcom/etherealnymph/courseflow/TimeTextParser;->adjustHour(ILjava/lang/String;)I

    move-result v0

    move v13, v5

    move v5, v0

    move v0, v13

    goto :goto_71

    :cond_70
    move v0, v5

    .line 47
    :goto_71
    invoke-static {p0, v5, v0}, Lcom/etherealnymph/courseflow/TimeTextParser;->toMillis(Ljava/time/LocalDate;II)J

    move-result-wide v0

    :catch_75
    return-wide v0

    .line 51
    :cond_76
    sget-object v3, Lcom/etherealnymph/courseflow/TimeTextParser;->RELATIVE:Ljava/util/regex/Pattern;

    invoke-virtual {v3, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v3

    .line 52
    invoke-virtual {v3}, Ljava/util/regex/Matcher;->find()Z

    move-result v4

    const/4 v9, 0x0

    const-wide/16 v10, 0x1

    if-eqz v4, :cond_d8

    .line 53
    invoke-virtual {v3, v6}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-virtual {v3}, Ljava/lang/String;->hashCode()I

    move-result v4

    const/4 v12, -0x1

    sparse-switch v4, :sswitch_data_194

    goto :goto_c0

    :sswitch_95
    const-string v4, "\u5927\u540e\u5929"

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-nez v3, :cond_9e

    goto :goto_c0

    :cond_9e
    move v12, v8

    goto :goto_c0

    :sswitch_a0
    const-string v4, "\u660e\u65e5"

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-nez v3, :cond_a9

    goto :goto_c0

    :cond_a9
    move v12, v7

    goto :goto_c0

    :sswitch_ab
    const-string v4, "\u660e\u5929"

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-nez v3, :cond_b4

    goto :goto_c0

    :cond_b4
    move v12, v6

    goto :goto_c0

    :sswitch_b6
    const-string v4, "\u540e\u5929"

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-nez v3, :cond_bf

    goto :goto_c0

    :cond_bf
    move v12, v5

    :goto_c0
    packed-switch v12, :pswitch_data_1a6

    move-object v3, v2

    goto :goto_d9

    :pswitch_c5
    const-wide/16 v3, 0x3

    .line 62
    invoke-virtual {v2, v3, v4}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v3

    goto :goto_d9

    .line 56
    :pswitch_cc
    invoke-virtual {v2, v10, v11}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v3

    goto :goto_d9

    :pswitch_d1
    const-wide/16 v3, 0x2

    .line 59
    invoke-virtual {v2, v3, v4}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v3

    goto :goto_d9

    :cond_d8
    move-object v3, v9

    :goto_d9
    if-nez v3, :cond_101

    .line 70
    sget-object v4, Lcom/etherealnymph/courseflow/TimeTextParser;->MONTH_DAY:Ljava/util/regex/Pattern;

    invoke-virtual {v4, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v4

    .line 71
    invoke-virtual {v4}, Ljava/util/regex/Matcher;->find()Z

    move-result v12

    if-eqz v12, :cond_101

    .line 72
    invoke-virtual {v2}, Ljava/time/LocalDate;->getYear()I

    move-result v3

    invoke-virtual {v4, v6}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v12

    invoke-static {v12}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v12

    .line 73
    invoke-virtual {v4, v7}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v4

    .line 108
    :try_start_fb
    invoke-static {v3, v12, v4}, Ljava/time/LocalDate;->of(III)Ljava/time/LocalDate;

    move-result-object v3
    :try_end_ff
    .catch Ljava/lang/Exception; {:try_start_fb .. :try_end_ff} :catch_100

    goto :goto_101

    :catch_100
    move-object v3, v9

    :cond_101
    :goto_101
    if-nez v3, :cond_150

    const-string v4, "\u8003\u8bd5"

    .line 76
    invoke-virtual {p0, v4}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v4

    if-nez v4, :cond_12b

    const-string v4, "\u4e0a\u8bfe"

    invoke-virtual {p0, v4}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v4

    if-nez v4, :cond_12b

    const-string v4, "\u622a\u6b62"

    invoke-virtual {p0, v4}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v4

    if-nez v4, :cond_12b

    const-string v4, "\u4e4b\u524d"

    .line 77
    invoke-virtual {p0, v4}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v4

    if-nez v4, :cond_12b

    const-string v4, "\u5468"

    invoke-virtual {p0, v4}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v4

    if-eqz v4, :cond_150

    .line 78
    :cond_12b
    sget-object v4, Lcom/etherealnymph/courseflow/TimeTextParser;->MONTH_DAY_DOT:Ljava/util/regex/Pattern;

    invoke-virtual {v4, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v4

    .line 79
    invoke-virtual {v4}, Ljava/util/regex/Matcher;->find()Z

    move-result v12

    if-eqz v12, :cond_150

    .line 80
    invoke-virtual {v2}, Ljava/time/LocalDate;->getYear()I

    move-result v2

    invoke-virtual {v4, v6}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v3

    .line 81
    invoke-virtual {v4, v7}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v4

    .line 108
    :try_start_14b
    invoke-static {v2, v3, v4}, Ljava/time/LocalDate;->of(III)Ljava/time/LocalDate;

    move-result-object v9
    :try_end_14f
    .catch Ljava/lang/Exception; {:try_start_14b .. :try_end_14f} :catch_14f

    :catch_14f
    move-object v3, v9

    :cond_150
    if-nez v3, :cond_153

    return-wide v0

    .line 88
    :cond_153
    sget-object v0, Lcom/etherealnymph/courseflow/TimeTextParser;->TIME:Ljava/util/regex/Pattern;

    invoke-virtual {v0, p0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object p0

    .line 89
    invoke-virtual {p0}, Ljava/util/regex/Matcher;->find()Z

    move-result v0

    if-eqz v0, :cond_180

    .line 90
    invoke-virtual {p0, v7}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v0

    .line 91
    invoke-virtual {p0, v8}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v1

    if-nez v1, :cond_16f

    move v1, v5

    goto :goto_177

    :cond_16f
    invoke-virtual {p0, v8}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Ljava/lang/Integer;->parseInt(Ljava/lang/String;)I

    move-result v1

    .line 92
    :goto_177
    invoke-virtual {p0, v6}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object p0

    invoke-static {v0, p0}, Lcom/etherealnymph/courseflow/TimeTextParser;->adjustHour(ILjava/lang/String;)I

    move-result p0

    goto :goto_183

    :cond_180
    const/16 p0, 0x9

    move v1, v5

    :goto_183
    const/16 v0, 0x18

    if-ne p0, v0, :cond_18d

    .line 95
    invoke-virtual {v3, v10, v11}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v3

    move v1, v5

    goto :goto_18e

    :cond_18d
    move v5, p0

    .line 99
    :goto_18e
    invoke-static {v3, v5, v1}, Lcom/etherealnymph/courseflow/TimeTextParser;->toMillis(Ljava/time/LocalDate;II)J

    move-result-wide v0

    :cond_192
    :goto_192
    return-wide v0

    nop

    :sswitch_data_194
    .sparse-switch
        0xa86db -> :sswitch_b6
        0xcb4db -> :sswitch_ab
        0xcc197 -> :sswitch_a0
        0x1593242 -> :sswitch_95
    .end sparse-switch

    :pswitch_data_1a6
    .packed-switch 0x0
        :pswitch_d1
        :pswitch_cc
        :pswitch_cc
        :pswitch_c5
    .end packed-switch
.end method

.method private static toMillis(Ljava/time/LocalDate;II)J
    .registers 4

    if-ltz p1, :cond_26

    const/16 v0, 0x17

    if-gt p1, v0, :cond_26

    if-ltz p2, :cond_26

    const/16 v0, 0x3b

    if-le p2, v0, :cond_d

    goto :goto_26

    .line 123
    :cond_d
    invoke-static {p1, p2}, Ljava/time/LocalTime;->of(II)Ljava/time/LocalTime;

    move-result-object p1

    invoke-static {p0, p1}, Ljava/time/LocalDateTime;->of(Ljava/time/LocalDate;Ljava/time/LocalTime;)Ljava/time/LocalDateTime;

    move-result-object p0

    .line 124
    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object p1

    invoke-virtual {p0, p1}, Ljava/time/LocalDateTime;->atZone(Ljava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object p0

    invoke-interface {p0}, Ljava/time/chrono/ChronoZonedDateTime;->toInstant()Ljava/time/Instant;

    move-result-object p0

    invoke-virtual {p0}, Ljava/time/Instant;->toEpochMilli()J

    move-result-wide p0

    return-wide p0

    :cond_26
    :goto_26
    const-wide/16 p0, 0x0

    return-wide p0
.end method
