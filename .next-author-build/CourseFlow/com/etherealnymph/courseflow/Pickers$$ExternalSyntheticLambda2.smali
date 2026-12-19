.class public final synthetic Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:Ljava/lang/Object;

.field public final synthetic f$2:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Store$TimeSlot;)V
    .registers 5

    const/16 v0, 0xe

    iput v0, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$2:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$1:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;)V
    .registers 5

    const/16 v0, 0xd

    iput v0, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$2:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$1:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V
    .registers 5

    .line 0
    iput p4, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$1:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$2:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 7

    iget p1, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->$r8$classId:I

    const/4 v0, 0x1

    const/4 v1, 0x0

    iget-object v2, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$2:Ljava/lang/Object;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$1:Ljava/lang/Object;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_160

    goto/16 :goto_155

    :pswitch_f
    check-cast p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    check-cast v3, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v2, [Ljava/lang/Runnable;

    .line 739
    iget-object p1, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {p1}, Ljava/util/ArrayList;->size()I

    move-result p1

    const/4 v0, 0x4

    if-lt p1, v0, :cond_24

    const-string p0, "\u4e00\u4e2a\u65f6\u95f4\u6bb5\u6700\u591a 4 \u4e2a\u5206\u6bb5"

    .line 740
    invoke-static {v3, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_6e

    .line 743
    :cond_24
    iget-object p1, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {p1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result p1

    if-eqz p1, :cond_2f

    const-string p1, "10:00"

    goto :goto_3f

    :cond_2f
    iget-object p1, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {p1}, Ljava/util/ArrayList;->size()I

    move-result v0

    add-int/lit8 v0, v0, -0x1

    invoke-virtual {p1, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    .line 744
    :goto_3f
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result p1

    add-int/lit8 p1, p1, 0xa

    .line 745
    invoke-static {v1, p1}, Ljava/lang/Math;->max(II)I

    move-result p1

    const/16 v0, 0x564

    invoke-static {v0, p1}, Ljava/lang/Math;->min(II)I

    move-result p1

    .line 746
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    new-instance v0, Lcom/etherealnymph/courseflow/Store$Segment;

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object v3

    add-int/lit8 p1, p1, 0x2d

    const/16 v4, 0x59b

    .line 747
    invoke-static {v4, p1}, Ljava/lang/Math;->min(II)I

    move-result p1

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object p1

    invoke-direct {v0, v3, p1}, Lcom/etherealnymph/courseflow/Store$Segment;-><init>(Ljava/lang/String;Ljava/lang/String;)V

    .line 746
    invoke-virtual {p0, v0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 748
    aget-object p0, v2, v1

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :goto_6e
    return-void

    .line 0
    :pswitch_6f
    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    invoke-static {p0, v2, v3}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$GN1g-co-tEfgm4s1RHg0ZRpRfbc(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Store$TimeSlot;)V

    return-void

    :pswitch_79
    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Course;

    .line 155
    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 156
    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Pickers;->editCourse(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;)V

    return-void

    .line 0
    :pswitch_86
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmScreen;

    check-cast v3, [Ljava/lang/String;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$AK8I5r-1MRGLCYFOoyDJj-L6wDk(Lcom/etherealnymph/courseflow/AlarmScreen;[Ljava/lang/String;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_90
    check-cast p0, Landroid/app/Activity;

    check-cast v3, Lcom/etherealnymph/courseflow/Palette;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Attachment;

    sget p1, Lcom/etherealnymph/courseflow/RichText;->$r8$clinit:I

    .line 229
    new-instance p1, Lcom/etherealnymph/courseflow/Sheet;

    iget-object v1, v2, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_a5

    const-string v1, "\u56fe\u7247"

    goto :goto_a7

    :cond_a5
    iget-object v1, v2, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    :goto_a7
    const/4 v4, 0x0

    invoke-direct {p1, p0, v3, v1, v4}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 230
    new-instance v1, Landroid/widget/ImageView;

    invoke-direct {v1, p0}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    .line 231
    iget-object p0, v2, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    const/16 v2, 0x640

    invoke-static {v2, v2, p0}, Lcom/etherealnymph/courseflow/Pickers;->decodeImage(IILjava/lang/String;)Landroid/graphics/Bitmap;

    move-result-object p0

    invoke-virtual {v1, p0}, Landroid/widget/ImageView;->setImageBitmap(Landroid/graphics/Bitmap;)V

    .line 232
    invoke-virtual {v1, v0}, Landroid/widget/ImageView;->setAdjustViewBounds(Z)V

    .line 233
    sget-object p0, Landroid/widget/ImageView$ScaleType;->FIT_CENTER:Landroid/widget/ImageView$ScaleType;

    invoke-virtual {v1, p0}, Landroid/widget/ImageView;->setScaleType(Landroid/widget/ImageView$ScaleType;)V

    .line 234
    invoke-virtual {p1, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 235
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void

    .line 0
    :pswitch_ca
    check-cast p0, Lcom/etherealnymph/courseflow/RichEditorHelper;

    check-cast v3, [Ljava/lang/String;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/RichEditorHelper;->$r8$lambda$R2WfS7MwH9MDNyEaM2_8czbDW-c(Lcom/etherealnymph/courseflow/RichEditorHelper;[Ljava/lang/String;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_d4
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v3, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$lszU8Ej7RiQ9oKcdyuDZRka884M(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/PrivateVault$Secret;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_de
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Note;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$GMDn1AwGfeiuSbCY3jOFT--iX2A(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Store$Note;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_e8
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v3, [Z

    check-cast v2, Landroid/widget/TextView;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$KMAEo64nAWm_Hyw3zxohdaxbUKI(Lcom/etherealnymph/courseflow/NotesScreen;[ZLandroid/widget/TextView;)V

    return-void

    :pswitch_f2
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v3, Landroid/widget/EditText;

    check-cast v2, Landroid/widget/EditText;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$wU89CEXPqGYVb09SeSDiJg7w6Xs(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Landroid/widget/EditText;)V

    return-void

    :pswitch_fc
    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Vault;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/MainActivity;->$r8$lambda$Z4ALQfbHPbX4IqG7yeJOyQqil5A(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_106
    check-cast p0, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    check-cast v3, Ljava/time/LocalDate;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    .line 114
    iget-object p0, p0, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;->f$0:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    .line 114
    check-cast p0, Lcom/etherealnymph/courseflow/AgendaScreen;

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/AgendaScreen;->$r8$lambda$FzYRkwWQANQ1g3OrSWLxAxN6pyk(Lcom/etherealnymph/courseflow/AgendaScreen;Ljava/time/LocalDate;)V

    .line 115
    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 0
    :pswitch_117
    check-cast p0, [Z

    check-cast v3, Landroid/widget/TextView;

    check-cast v2, Lcom/etherealnymph/courseflow/Palette;

    .line 208
    aget-boolean p1, p0, v1

    xor-int/2addr p1, v0

    aput-boolean p1, p0, v1

    if-eqz p1, :cond_127

    const-string p0, "\u8c03\u4f11\u4e0a\u73ed\u65e5"

    goto :goto_129

    :cond_127
    const-string p0, "\u8282\u5047\u65e5\uff08\u4f11\u606f\uff09"

    .line 209
    :goto_129
    invoke-virtual {v3, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 210
    invoke-static {v3, v0, v2}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    return-void

    .line 0
    :pswitch_130
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmScreen;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Alarm;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$M5f7RiC6WfMJo4NN9PDJJ116TOc(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_13a
    check-cast p0, Lcom/etherealnymph/courseflow/AgendaScreen;

    check-cast v3, Lcom/etherealnymph/courseflow/AgendaScreen$Occ;

    check-cast v2, Ljava/time/LocalDate;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/AgendaScreen;->$r8$lambda$QiojnmczesCW7I49dKeHWv5c23s(Lcom/etherealnymph/courseflow/AgendaScreen;Lcom/etherealnymph/courseflow/AgendaScreen$Occ;Ljava/time/LocalDate;)V

    return-void

    :pswitch_144
    check-cast p0, Lcom/etherealnymph/courseflow/Pickers$OnNumber;

    check-cast v3, Lcom/etherealnymph/courseflow/WheelPicker;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    .line 89
    invoke-virtual {v3}, Lcom/etherealnymph/courseflow/WheelPicker;->getValue()I

    move-result p1

    invoke-interface {p0, p1}, Lcom/etherealnymph/courseflow/Pickers$OnNumber;->picked(I)V

    .line 90
    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 0
    :goto_155
    check-cast p0, Lcom/etherealnymph/courseflow/TodosScreen;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Todo;

    check-cast v2, Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {p0, v3, v2}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$AkICsdhF6Rh2D6jGNyC0xS4oZ3k(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    nop

    :pswitch_data_160
    .packed-switch 0x0
        :pswitch_144
        :pswitch_13a
        :pswitch_130
        :pswitch_117
        :pswitch_106
        :pswitch_fc
        :pswitch_f2
        :pswitch_e8
        :pswitch_de
        :pswitch_d4
        :pswitch_ca
        :pswitch_90
        :pswitch_86
        :pswitch_79
        :pswitch_6f
        :pswitch_f
    .end packed-switch
.end method
