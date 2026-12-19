.class public abstract Lcom/etherealnymph/courseflow/DefaultHolidays;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field private static final CACHE:Ljava/util/HashMap;


# direct methods
.method static constructor <clinit>()V
    .registers 1

    .line 16
    new-instance v0, Ljava/util/HashMap;

    invoke-direct {v0}, Ljava/util/HashMap;-><init>()V

    sput-object v0, Lcom/etherealnymph/courseflow/DefaultHolidays;->CACHE:Ljava/util/HashMap;

    return-void
.end method

.method public static nameOf(Ljava/time/LocalDate;)Ljava/lang/String;
    .registers 9

    .line 22
    sget-object v0, Lcom/etherealnymph/courseflow/DefaultHolidays;->CACHE:Ljava/util/HashMap;

    invoke-virtual {v0, p0}, Ljava/util/HashMap;->get(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Ljava/lang/String;

    if-eqz v1, :cond_b

    return-object v1

    .line 34
    :cond_b
    invoke-virtual {p0}, Ljava/time/LocalDate;->getMonthValue()I

    move-result v1

    .line 35
    invoke-virtual {p0}, Ljava/time/LocalDate;->getDayOfMonth()I

    move-result v2

    const/4 v3, 0x1

    if-ne v1, v3, :cond_1c

    if-ne v2, v3, :cond_1c

    const-string v1, "\u5143\u65e6"

    goto/16 :goto_98

    :cond_1c
    const/4 v4, 0x5

    if-ne v1, v4, :cond_27

    if-lt v2, v3, :cond_27

    if-gt v2, v4, :cond_27

    const-string v1, "\u52b3\u52a8\u8282"

    goto/16 :goto_98

    :cond_27
    const/16 v5, 0xa

    if-ne v1, v5, :cond_33

    if-lt v2, v3, :cond_33

    const/4 v1, 0x7

    if-gt v2, v1, :cond_33

    const-string v1, "\u56fd\u5e86\u8282"

    goto :goto_98

    .line 39
    :cond_33
    invoke-static {p0}, Lcom/etherealnymph/courseflow/SolarTerms;->nameOf(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v1

    const-string v2, "\u6e05\u660e"

    .line 40
    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_42

    const-string v1, "\u6e05\u660e\u8282"

    goto :goto_98

    .line 43
    :cond_42
    :try_start_42
    new-instance v1, Landroid/icu/util/ChineseCalendar;

    invoke-direct {v1}, Landroid/icu/util/ChineseCalendar;-><init>()V

    const/16 v2, 0xc

    const/4 v5, 0x0

    .line 44
    invoke-virtual {p0, v2, v5}, Ljava/time/LocalDate;->atTime(II)Ljava/time/LocalDateTime;

    move-result-object v2

    .line 45
    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object v6

    invoke-virtual {v2, v6}, Ljava/time/LocalDateTime;->atZone(Ljava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object v2

    invoke-interface {v2}, Ljava/time/chrono/ChronoZonedDateTime;->toInstant()Ljava/time/Instant;

    move-result-object v2

    invoke-virtual {v2}, Ljava/time/Instant;->toEpochMilli()J

    move-result-wide v6

    .line 44
    invoke-virtual {v1, v6, v7}, Landroid/icu/util/Calendar;->setTimeInMillis(J)V

    const/4 v2, 0x2

    .line 46
    invoke-virtual {v1, v2}, Landroid/icu/util/Calendar;->get(I)I

    move-result v2

    add-int/2addr v2, v3

    .line 47
    invoke-virtual {v1, v4}, Landroid/icu/util/Calendar;->get(I)I

    move-result v6

    const/16 v7, 0x16

    .line 48
    invoke-virtual {v1, v7}, Landroid/icu/util/Calendar;->get(I)I

    move-result v1

    if-ne v1, v3, :cond_74

    move v5, v3

    :cond_74
    if-nez v5, :cond_80

    if-ne v2, v3, :cond_80

    if-lt v6, v3, :cond_80

    const/4 v1, 0x3

    if-gt v6, v1, :cond_80

    const-string v1, "\u6625\u8282"

    goto :goto_98

    :cond_80
    if-nez v5, :cond_89

    if-ne v2, v4, :cond_89

    if-ne v6, v4, :cond_89

    const-string v1, "\u7aef\u5348\u8282"

    goto :goto_98

    :cond_89
    if-nez v5, :cond_96

    const/16 v1, 0x8

    if-ne v2, v1, :cond_96

    const/16 v1, 0xf

    if-ne v6, v1, :cond_96

    const-string v1, "\u4e2d\u79cb\u8282"
    :try_end_95
    .catchall {:try_start_42 .. :try_end_95} :catchall_96

    goto :goto_98

    :catchall_96
    :cond_96
    const-string v1, ""

    .line 25
    :goto_98
    invoke-virtual {v0, p0, v1}, Ljava/util/HashMap;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    return-object v1
.end method
